import XCTest

final class ElementiaUITests: XCTestCase {
    override func setUp() { continueAfterFailure = false }

    private func launch(_ args: [String], demo: String? = nil) -> XCUIApplication {
        let app = XCUIApplication()
        app.launchArguments = args
        if let demo { app.launchEnvironment["DEMO_RECORD"] = demo }
        app.launch()
        XCTAssertTrue(app.webViews.firstMatch.waitForExistence(timeout: 60))
        return app
    }

    private func text(_ app: XCUIApplication, _ s: String) -> XCUIElement {
        app.webViews.descendants(matching: .any).matching(NSPredicate(format: "label CONTAINS %@", s)).firstMatch
    }

    private func button(_ app: XCUIApplication, _ s: String) -> XCUIElement {
        app.webViews.buttons.matching(NSPredicate(format: "label CONTAINS %@", s)).firstMatch
    }

    private func shot(_ name: String) {
        let a = XCTAttachment(screenshot: XCUIScreen.main.screenshot())
        a.name = name
        a.lifetime = .keepAlways
        add(a)
    }

    private func scrollTo(_ app: XCUIApplication, _ e: XCUIElement) {
        for _ in 0..<40 where !e.isHittable { app.swipeUp(velocity: .fast) }
        XCTAssertTrue(e.isHittable, "見える所に来ない: \(e)")
    }

    private func openParent(_ app: XCUIApplication) {
        let gate = button(app, "おうちのかたへ")
        XCTAssertTrue(gate.waitForExistence(timeout: 60))
        scrollTo(app, gate)
        gate.tap()
        let hold = button(app, "長押しで開く")
        XCTAssertTrue(hold.waitForExistence(timeout: 20))
        hold.press(forDuration: 2.6)
        XCTAssertTrue(text(app, "学習の記録").waitForExistence(timeout: 20))
    }

    func test1_ParentPageHasPolicyAndExport() {
        let app = launch(["-resetRecord"])
        shot("check-home")
        openParent(app)
        shot("check-parent")
        XCTAssertTrue(text(app, "このアプリは、氏名").waitForExistence(timeout: 10))
        let out = button(app, "書き出す")
        scrollTo(app, out)
        out.tap()
        let sheet = app.otherElements["ActivityListView"]
        XCTAssertTrue(sheet.waitForExistence(timeout: 30), "共有画面が開かない")
        shot("check-share")
    }

    /// Webの保存場所が消えても、控えから記録が戻る
    func test2_RecordSurvivesLostWebStorage() {
        var app = launch(["-resetRecord"])
        let stage = app.webViews.buttons.matching(NSPredicate(format: "label CONTAINS %@", "□")).firstMatch
        XCTAssertTrue(stage.waitForExistence(timeout: 60))
        scrollTo(app, stage)
        stage.tap()
        sleep(3)
        shot("check-drill")
        XCUIDevice.shared.press(.home)
        sleep(2)
        app.terminate()

        app = launch(["-loseWebStorage"])
        openParent(app)
        XCTAssertFalse(text(app, "まだありません").exists, "控えから戻っていない")
    }
}
