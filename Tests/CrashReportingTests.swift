//
//  CrashReportingTests.swift
//  MailNotifierTests
//
//  Crash reporting starts only from a real DSN. A dev build or a fork has the
//  unsubstituted build setting in Info.plist and must stay off.
//
//  Copyright (c) 2026 Strategic Nerds. All rights reserved.
//

import XCTest
import Sentry
@testable import Mail_Notifier

final class CrashReportingTests: XCTestCase {

    func testSentryDoesNotCollectNetworkRequestsOrRetryTheOldCache() {
        let options = Options()
        let oldCache = options.cacheDirectoryPath
        CrashReporting.configure(options, dsn: "http://test@localhost/1")

        XCTAssertFalse(options.enableCaptureFailedRequests)
        XCTAssertFalse(options.enableNetworkTracking)
        XCTAssertFalse(options.enableNetworkBreadcrumbs)
        XCTAssertTrue(options.tracePropagationTargets.isEmpty)
        XCTAssertNotEqual(options.cacheDirectoryPath, oldCache)
    }

    func testSyntheticProviderFailuresKeepStatusButNoRequestData() async throws {
        let defaults = UserDefaults.standard
        let previous = defaults.object(forKey: Telemetry.optInKey)
        defaults.set(true, forKey: Telemetry.optInKey)
        let cache = FileManager.default.temporaryDirectory.appendingPathComponent(UUID().uuidString)
        defer {
            SentrySDK.close()
            defaults.set(previous, forKey: Telemetry.optInKey)
            try? FileManager.default.removeItem(at: cache)
        }
        let lock = NSLock()
        var captured: [Event] = []
        SentrySDK.start { options in
            CrashReporting.configure(options, dsn: "http://test@localhost/1")
            options.cacheDirectoryPath = cache.path
            options.enableCrashHandler = false
            options.enableAutoSessionTracking = false
            options.beforeSend = { event in
                lock.withLock { captured.append(event) }
                return nil
            }
        }

        let configuration = URLSessionConfiguration.ephemeral
        configuration.protocolClasses = [SyntheticFailureProtocol.self]
        let session = URLSession(configuration: configuration)
        defer { session.invalidateAndCancel() }

        let fixtures: [(String, AccountType, CrashReporting.MailOperation)] = [
            ("https://gmail.googleapis.com/gmail/v1/users/fixture-mailbox%40example.invalid/messages/fixture-message?cursor=fixture-query",
             .gmail, .messageDetails),
            ("https://graph.microsoft.com/v1.0/users/fixture-mailbox/mailFolders/fixture-folder?cursor=fixture-query",
             .outlook, .unreadCount)
        ]
        for (path, provider, operation) in fixtures {
            let url = try XCTUnwrap(URL(string: path))
            let (_, response) = try await session.data(from: url)
            let status = try XCTUnwrap(response as? HTTPURLResponse).statusCode
            CrashReporting.reportMailHTTPFailure(provider: provider, operation: operation, statusCode: status)
        }
        CrashReporting.reportMailHTTPFailure(provider: .gmail, operation: .messageList, statusCode: 499)
        CrashReporting.reportMailHTTPFailure(provider: .gmail, operation: .messageList, statusCode: 600)
        defaults.set(false, forKey: Telemetry.optInKey)
        CrashReporting.reportMailHTTPFailure(provider: .gmail, operation: .messageList, statusCode: 503)

        let events = lock.withLock { captured }
        XCTAssertEqual(events.map(\.tags), [
            ["provider": "gmail", "operation": "message_details", "http.status_code": "503"],
            ["provider": "outlook", "operation": "unread_count", "http.status_code": "502"]
        ])
        for event in events {
            let payload = event.serialize()
            XCTAssertNil(payload["request"])
            let json = String(decoding: try JSONSerialization.data(withJSONObject: payload), as: UTF8.self)
            XCTAssertFalse(json.contains("fixture-"))
            XCTAssertFalse(json.contains("gmail.googleapis.com"))
            XCTAssertFalse(json.contains("graph.microsoft.com"))
        }
    }

    func testTelemetryTransportsBlockRequestsWhenConsentIsOff() async throws {
        let defaults = UserDefaults.standard
        let previous = defaults.object(forKey: Telemetry.optInKey)
        defer { defaults.set(previous, forKey: Telemetry.optInKey) }
        let request = URLRequest(url: try XCTUnwrap(URL(string: "https://telemetry.example.invalid/")))
        let options = Options()
        CrashReporting.configure(options, dsn: "http://test@localhost/1")
        let sentry = try XCTUnwrap(options.urlSession)
        let analytics = URLSession(configuration: TelemetryConsentProtocol.sessionConfiguration())

        defaults.set(false, forKey: Telemetry.optInKey)
        for session in [sentry, analytics] {
            do {
                _ = try await session.data(for: request)
                XCTFail("Telemetry request was allowed while off")
            } catch let error as URLError {
                XCTAssertEqual(error.code, .cancelled)
            }
        }
        defaults.set(true, forKey: Telemetry.optInKey)
        XCTAssertFalse(TelemetryConsentProtocol.canInit(with: request))
    }

    func testMissingOrEmptyDSNIsUnusable() {
        XCTAssertNil(CrashReporting.usableDSN(nil))
        XCTAssertNil(CrashReporting.usableDSN(""))
        XCTAssertNil(CrashReporting.usableDSN("   "))
    }

    func testUnsubstitutedBuildSettingIsUnusable() {
        XCTAssertNil(CrashReporting.usableDSN("$(SENTRY_DSN)"))
    }

    func testRealDSNIsUsed() {
        XCTAssertEqual(CrashReporting.usableDSN(" https://key@o1.ingest.us.sentry.io/42 "),
                       "https://key@o1.ingest.us.sentry.io/42")
    }

    func testReleaseNameMatchesCocoaDefault() {
        XCTAssertEqual(
            CrashReporting.releaseName(identifier: "com.strategicnerds.MailNotifierApp",
                                       version: "3.9.0",
                                       build: "38"),
            "com.strategicnerds.MailNotifierApp@3.9.0+38"
        )
    }

    func testReleaseNameOmitsBuildWhenMissing() {
        XCTAssertEqual(
            CrashReporting.releaseName(identifier: "com.example.App", version: "1.0.0", build: nil),
            "com.example.App@1.0.0"
        )
        XCTAssertEqual(
            CrashReporting.releaseName(identifier: "com.example.App", version: "1.0.0", build: ""),
            "com.example.App@1.0.0"
        )
    }

    func testReleaseNameRequiresIdentifierAndVersion() {
        XCTAssertNil(CrashReporting.releaseName(identifier: nil, version: "1.0", build: "1"))
        XCTAssertNil(CrashReporting.releaseName(identifier: "", version: "1.0", build: "1"))
        XCTAssertNil(CrashReporting.releaseName(identifier: "id", version: nil, build: "1"))
        XCTAssertNil(CrashReporting.releaseName(identifier: "id", version: "", build: "1"))
    }

    func testDistIsTheBuildNumber() {
        XCTAssertEqual(CrashReporting.dist("38"), "38")
        XCTAssertEqual(CrashReporting.dist(" 38 "), "38")
        XCTAssertNil(CrashReporting.dist(nil))
        XCTAssertNil(CrashReporting.dist(""))
        XCTAssertNil(CrashReporting.dist("   "))
    }

    func testEnvironmentIsDebugInTestBuilds() {
        XCTAssertEqual(CrashReporting.environment, "debug")
    }

    func testHostAppReleaseNameMatchesCocoaDefault() throws {
        let identifier = try XCTUnwrap(Bundle.main.bundleIdentifier)
        let version = try XCTUnwrap(Bundle.main.object(forInfoDictionaryKey: "CFBundleShortVersionString") as? String)
        let build = try XCTUnwrap(Bundle.main.object(forInfoDictionaryKey: kCFBundleVersionKey as String) as? String)
        XCTAssertEqual(identifier, "com.strategicnerds.MailNotifierApp")
        XCTAssertEqual(
            CrashReporting.releaseName(identifier: identifier, version: version, build: build),
            "\(identifier)@\(version)+\(build)"
        )
        XCTAssertEqual(CrashReporting.dist(build), build)
    }
}

private final class SyntheticFailureProtocol: URLProtocol {
    override class func canInit(with request: URLRequest) -> Bool { true }
    override class func canonicalRequest(for request: URLRequest) -> URLRequest { request }

    override func startLoading() {
        let url = request.url!
        let status = url.host == "gmail.googleapis.com" ? 503 : 502
        let response = HTTPURLResponse(url: url, statusCode: status, httpVersion: nil,
                                       headerFields: ["Location": url.absoluteString])!
        client?.urlProtocol(self, didReceive: response, cacheStoragePolicy: .notAllowed)
        client?.urlProtocolDidFinishLoading(self)
    }

    override func stopLoading() {}
}
