import UIKit
import WebKit

final class DrillViewController: UIViewController {
    private let store = RecordStore()
    private var webView: WKWebView!

    override var preferredStatusBarStyle: UIStatusBarStyle { .lightContent }
    override var prefersHomeIndicatorAutoHidden: Bool { false }
    override var preferredScreenEdgesDeferringSystemGestures: UIRectEdge { .bottom }

    override func viewDidLoad() {
        super.viewDidLoad()
        view.backgroundColor = UIColor(named: "LaunchBackground")
        #if DEBUG
        if CommandLine.arguments.contains("-resetRecord") { store.removeForTesting() }
        if let demo = ProcessInfo.processInfo.environment["DEMO_RECORD"] { store.save(demo) }
        #endif
        blockNetwork { [weak self] rules in self?.start(rules) }
        NotificationCenter.default.addObserver(forName: UIApplication.didEnterBackgroundNotification,
                                               object: nil, queue: .main) { [store] _ in store.flush() }
    }

    /// 外部との通信を、すべてふさぐ。
    private func blockNetwork(_ done: @escaping (WKContentRuleList?) -> Void) {
        let rules = #"[{"trigger":{"url-filter":"^(https?|wss?)://"},"action":{"type":"block"}}]"#
        WKContentRuleListStore.default().compileContentRuleList(forIdentifier: "offline", encodedContentRuleList: rules) { list, _ in
            done(list)
        }
    }

    private func start(_ rules: WKContentRuleList?) {
        let config = WKWebViewConfiguration()
        config.setURLSchemeHandler(BundleSchemeHandler(), forURLScheme: BundleSchemeHandler.scheme)
        #if DEBUG
        if CommandLine.arguments.contains("-resetRecord") || CommandLine.arguments.contains("-loseWebStorage") {
            config.websiteDataStore = .nonPersistent()   // Webの保存場所が消えた場合を試す
        }
        #endif
        let user = config.userContentController
        if let rules { user.add(rules) }
        user.addScriptMessageHandler(self, contentWorld: .page, name: "native")
        // 控えは、画面のプログラムが動く前に渡す
        let saved = store.load().flatMap { try? JSONEncoder().encode($0) }.flatMap { String(data: $0, encoding: .utf8) } ?? "null"
        user.addUserScript(WKUserScript(source: "window.__savedRecord=\(saved);",
                                        injectionTime: .atDocumentStart, forMainFrameOnly: true))
        #if DEBUG
        if CommandLine.arguments.contains("-calm") {
            // GitHubのMacには画面を速く描く部品がなく、バトルの動きだけで確認が止まる。「視差効果を減らす」と同じ見た目にする
            user.addUserScript(WKUserScript(source: """
                const s=document.createElement('style');s.textContent='*,*::before,*::after{animation:none!important;transition:none!important}';
                document.head.appendChild(s);
                """, injectionTime: .atDocumentEnd, forMainFrameOnly: true))
        }
        #endif

        let web = WKWebView(frame: view.bounds, configuration: config)
        web.translatesAutoresizingMaskIntoConstraints = false
        web.navigationDelegate = self
        web.uiDelegate = self
        web.allowsLinkPreview = false
        web.allowsBackForwardNavigationGestures = false
        web.scrollView.contentInsetAdjustmentBehavior = .never   // 余白は画面側のCSS(safe-area)で取る
        web.isOpaque = false
        web.backgroundColor = view.backgroundColor
        #if DEBUG
        web.isInspectable = true
        #endif
        view.addSubview(web)
        // 上は時計などの下から始める(下へ動かしたとき、見出しと時計が重ならないように)。横と下の余白はCSSで取る
        NSLayoutConstraint.activate([
            web.topAnchor.constraint(equalTo: view.safeAreaLayoutGuide.topAnchor),
            web.leadingAnchor.constraint(equalTo: view.leadingAnchor),
            web.trailingAnchor.constraint(equalTo: view.trailingAnchor),
            web.bottomAnchor.constraint(equalTo: view.bottomAnchor),
        ])
        webView = web
        web.load(URLRequest(url: BundleSchemeHandler.start))
    }

    private func share(name: String, text: String, reply: @escaping (Any?, String?) -> Void) {
        let file = FileManager.default.temporaryDirectory.appendingPathComponent((name as NSString).lastPathComponent)
        do { try Data(text.utf8).write(to: file, options: .atomic) } catch { return reply(nil, "write") }
        present(share: file, reply: reply)
    }

    private func present(share item: Any, reply: @escaping (Any?, String?) -> Void) {
        let sheet = UIActivityViewController(activityItems: [item], applicationActivities: nil)
        sheet.popoverPresentationController?.sourceView = view
        sheet.popoverPresentationController?.sourceRect = CGRect(x: view.bounds.midX, y: view.bounds.midY, width: 1, height: 1)
        sheet.popoverPresentationController?.permittedArrowDirections = []
        sheet.completionWithItemsHandler = { _, completed, _, _ in reply(completed, nil) }
        present(sheet, animated: true)
    }
}

extension DrillViewController: WKScriptMessageHandlerWithReply {
    func userContentController(_ controller: WKUserContentController, didReceive message: WKScriptMessage,
                               replyHandler: @escaping (Any?, String?) -> Void) {
        guard message.frameInfo.isMainFrame, let body = message.body as? [String: Any] else { return replyHandler(nil, "bad") }
        switch body["type"] as? String {
        case "save":
            if let text = body["text"] as? String { store.save(text) }
            replyHandler(true, nil)
        case "share":
            guard let name = body["name"] as? String, let text = body["text"] as? String else { return replyHandler(nil, "bad") }
            share(name: name, text: text, reply: replyHandler)
        case "shareText":
            guard let text = body["text"] as? String, !text.isEmpty else { return replyHandler(nil, "bad") }
            present(share: text, reply: replyHandler)
        case "haptic":
            let good = body["good"] as? Bool ?? true
            UINotificationFeedbackGenerator().notificationOccurred(good ? .success : .warning)
            replyHandler(true, nil)
        default:
            replyHandler(nil, "unknown")
        }
    }
}

extension DrillViewController: WKNavigationDelegate, WKUIDelegate {
    func webView(_ webView: WKWebView, decidePolicyFor action: WKNavigationAction,
                 decisionHandler: @escaping (WKNavigationActionPolicy) -> Void) {
        let scheme = action.request.url?.scheme
        decisionHandler(scheme == BundleSchemeHandler.scheme || scheme == "about" ? .allow : .cancel)
    }

    func webViewWebContentProcessDidTerminate(_ webView: WKWebView) {
        // 控えから戻せるように、画面を作り直す
        webView.removeFromSuperview()
        blockNetwork { [weak self] rules in self?.start(rules) }
    }
}
