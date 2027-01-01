import XCTest

final class ElementiaUITests: XCTestCase {
    override func setUp() { continueAfterFailure = false }

    private func launch(_ args: [String], demo: String? = nil) -> XCUIApplication {
        let app = XCUIApplication()
        app.launchArguments = args + ["-calm"]
        if let demo { app.launchEnvironment["DEMO_RECORD"] = demo }
        app.launch()
        XCTAssertTrue(app.webViews.firstMatch.waitForExistence(timeout: 60))
        // 組み立て直後の最初の起動だけ、画面が出るまでに1分をこえることがある
        XCTAssertTrue(button(app, "年生").waitForExistence(timeout: 240))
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
        // 遠いうちは速く、近づいたらゆっくり動かす。通りすぎたら、もどる
        for _ in 0..<40 where !e.isHittable {
            let screen = app.frame, y = e.frame.midY
            if y < screen.midY { app.swipeDown(velocity: .slow) }
            else { app.swipeUp(velocity: y > screen.maxY + screen.height ? .fast : .slow) }
        }
        XCTAssertTrue(e.isHittable, "見える所に来ない: \(e)")
    }

    private func openParent(_ app: XCUIApplication) {
        let gate = button(app, "おうちの")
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
        // 下へ動かしたあとも、見出しのボタンが時計や電池の表示と重ならない
        let web = app.webViews.firstMatch.frame, home = button(app, "ホームへ").frame
        XCTAssertGreaterThan(web.minY, 20)
        XCTAssertGreaterThanOrEqual(home.minY, web.minY)
        shot("check-scrolled")
        out.tap()
        let sheet = app.otherElements["ActivityListView"]
        XCTAssertTrue(sheet.waitForExistence(timeout: 30), "共有画面が開かない")
        shot("check-share")
    }

    /// 画面で変えた内容が、Webの保存場所が消えても控えから戻る。
    /// 「すべてのステージを選べる」にすると、閉じたステージ（「…あつめると ひらくよ」）が無くなることで見分ける
    func test2_RecordSurvivesLostWebStorage() {
        var app = launch(["-resetRecord"])
        XCTAssertTrue(button(app, "あつめると").waitForExistence(timeout: 10), "始めから、すべて開いている")
        openParent(app)
        let all = text(app, "すべてのステージを選べる")
        XCTAssertTrue(all.waitForExistence(timeout: 10))
        scrollTo(app, all)
        all.tap()
        button(app, "ホームへ").tap()
        XCTAssertTrue(button(app, "年生").waitForExistence(timeout: 20))
        XCTAssertFalse(button(app, "あつめると").exists, "設定が変わっていない")
        XCUIDevice.shared.press(.home)
        sleep(2)
        app.terminate()

        app = launch(["-loseWebStorage"])
        XCTAssertFalse(button(app, "あつめると").exists, "控えから戻っていない")
    }

    /// ストアにのせる画面写真。見本の記録を入れて、実際の画面をとる
    func test3_StoreScreenshots() throws {
        let demo = try demoRecord()
        func fresh() -> XCUIApplication {
            let app = launch(["-resetRecord"], demo: demo)
            XCTAssertTrue(button(app, "3年生").waitForExistence(timeout: 60))
            sleep(3)
            return app
        }
        // 「教育」だけに出すので、学年のタブや保護者のページは写さない
        var app = fresh()
        let battle = button(app, "バトル")
        scrollTo(app, battle)
        battle.tap()
        sleep(4)
        shot("store-1-battle")
        app = fresh()
        startFirstSet(app)
        shot("store-2-drill")
        app = fresh()
        let web = app.webViews.firstMatch, tab = button(app, "3年生")
        for _ in 0..<12 where tab.exists && tab.frame.maxY > web.frame.minY + 60 {
            web.coordinate(withNormalizedOffset: CGVector(dx: 0.5, dy: 0.7))
                .press(forDuration: 0.1, thenDragTo: web.coordinate(withNormalizedOffset: CGVector(dx: 0.5, dy: 0.5)),
                       withVelocity: .slow, thenHoldForDuration: 0.3)
        }
        sleep(1)
        shot("store-3-units")
        app = fresh()
        openTest(app)
        shot("store-4-test")
        app = fresh()
        let monsters = button(app, "モンスター")
        scrollTo(app, monsters)
        monsters.tap()
        sleep(3)
        shot("store-5-monsters")
    }

    /// テストの途中でメモを開いて書き、閉じても問題がそのまま続く
    func test4_TestMemo() throws {
        let app = launch(["-resetRecord"], demo: try demoRecord())
        openTest(app)
        button(app, "メモ").tap()
        let close = button(app, "とじる")
        XCTAssertTrue(close.waitForExistence(timeout: 10), "メモが開かない")
        let web = app.webViews.firstMatch
        web.coordinate(withNormalizedOffset: CGVector(dx: 0.3, dy: 0.3))
            .press(forDuration: 0.05, thenDragTo: web.coordinate(withNormalizedOffset: CGVector(dx: 0.6, dy: 0.5)))
        shot("check-memo")
        close.tap()
        XCTAssertTrue(button(app, "こうげき").waitForExistence(timeout: 10))
        XCTAssertFalse(button(app, "とじる").isHittable, "メモが閉じない")
    }

    /// 「報告を送る」で、文章を送るiOSの共有画面が開く
    func test5_ReportOpensShareSheet() throws {
        let app = launch(["-resetRecord"], demo: try demoRecord())
        openParent(app)
        let send = button(app, "報告を送る")
        XCTAssertTrue(send.waitForExistence(timeout: 20))
        scrollTo(app, send)
        shot("check-report")
        send.tap()
        let sheet = app.otherElements["ActivityListView"]
        XCTAssertTrue(sheet.waitForExistence(timeout: 30), "共有画面が開かない")
        sleep(2)
        shot("check-report-share")
        XCTAssertFalse(button(app, "コピーする").isHittable, "共有できず、コピーの形になった")
    }

    /// 宿題が終わった日は、ホームの報告ボタンからもiOSの共有画面が開く
    func test6_HomeworkReportOpensShareSheet() throws {
        let app = launch(["-resetRecord"], demo: try demoRecord(homeworkDone: true))
        let send = app.webViews.buttons.matching(NSPredicate(format: "label CONTAINS %@ OR label CONTAINS %@", "ほうこく", "報告")).firstMatch
        XCTAssertTrue(send.waitForExistence(timeout: 20), "宿題の報告ボタンがない")
        scrollTo(app, send)
        shot("check-homework")
        send.tap()
        XCTAssertTrue(app.otherElements["ActivityListView"].waitForExistence(timeout: 30), "共有画面が開かない")
        sleep(2)
        shot("check-homework-share")
        XCTAssertFalse(button(app, "コピーする").isHittable, "共有できず、コピーの形になった")
    }

    /// 「考え方」の動く説明が出て、次の場面へ進み、ホームへもどれる
    func test7_HintAnimation() throws {
        let app = launch(["-resetRecord"], demo: try demoRecord())
        let hint = button(app, "考え方")
        XCTAssertTrue(hint.waitForExistence(timeout: 20))
        scrollTo(app, hint)
        hint.tap()
        let next = app.webViews.buttons.matching(NSPredicate(format: "label BEGINSWITH %@ OR label BEGINSWITH %@", "つぎの", "次の")).firstMatch
        XCTAssertTrue(next.waitForExistence(timeout: 20), "動く説明が出ない")
        scrollTo(app, next)
        shot("check-kangae-1")
        for _ in 0..<2 { next.tap(); sleep(2) }
        shot("check-kangae-2")
        app.swipeUp(velocity: .slow)
        sleep(1)
        shot("check-kangae-points")
        button(app, "ホームへ").tap()
        XCTAssertTrue(button(app, "年生").waitForExistence(timeout: 20))
    }

    private func openTest(_ app: XCUIApplication) {
        let test = button(app, "1学期まつ")
        XCTAssertTrue(test.waitForExistence(timeout: 60))
        scrollTo(app, test)
        test.tap()
        for name in ["ちょうせん", "このなかまで"] {
            let b = button(app, name)
            XCTAssertTrue(b.waitForExistence(timeout: 20))
            sleep(1)
            scrollTo(app, b)
            b.tap()
        }
        XCTAssertTrue(button(app, "メモ").waitForExistence(timeout: 20))
        sleep(4)
    }

    private func startFirstSet(_ app: XCUIApplication) {
        let stage = app.webViews.buttons.matching(NSPredicate(format: "label CONTAINS %@", "□")).firstMatch
        XCTAssertTrue(stage.waitForExistence(timeout: 60))
        scrollTo(app, stage)
        stage.tap()
        let start = app.webViews.buttons.matching(NSPredicate(format: "label CONTAINS %@ OR label CONTAINS %@", "かいし", "開始")).firstMatch
        XCTAssertTrue(start.waitForExistence(timeout: 20))
        start.tap()
        let ok = app.webViews.buttons.matching(NSPredicate(format: "label CONTAINS %@ OR label CONTAINS %@", "わかった", "分かった")).firstMatch          // はじめての単元だけ、考え方が先に出る
        if ok.waitForExistence(timeout: 5) { shot("check-hint"); scrollTo(app, ok); ok.tap() }
        sleep(2)
        shot("check-drill")
    }

    /// demo.json の日付は「何ミリ秒前か」で書いてあるので、今の時刻を足す
    private func demoRecord(homeworkDone: Bool = false) throws -> String {
        let url = Bundle(for: Self.self).url(forResource: "demo", withExtension: "json")!
        var j = try JSONSerialization.jsonObject(with: Data(contentsOf: url)) as! [String: Any]
        let now = (Date().timeIntervalSince1970 * 1000).rounded()
        j["upd"] = now
        j["hist"] = (j["hist"] as! [[String: Any]]).map { h -> [String: Any] in
            var h = h
            h["d"] = now + (h["d"] as! Double)
            return h
        }
        if homeworkDone {   // 毎日1回の宿題を、ついさっき終えたことにする
            j["hw"] = ["wd": [Int](repeating: 1, count: 7), "days": [String: Int]()] as [String: Any]
            var h = (j["hist"] as! [[String: Any]])[0]
            h["d"] = now - 1000; h["t0"] = now - 2000; h["hw"] = 1
            j["hist"] = [h] + (j["hist"] as! [[String: Any]])
        }
        return String(data: try JSONSerialization.data(withJSONObject: j), encoding: .utf8)!
    }
}
