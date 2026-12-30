import Foundation

/// 学習の記録の控え。Webの保存場所はiOSが空き容量の都合で消すことがあるので、
/// 同じ内容をApplication Supportにも置く(端末のバックアップにも入る)。
final class RecordStore {
    private let url: URL
    private let queue = DispatchQueue(label: "record-store")

    init() {
        let dir = FileManager.default.urls(for: .applicationSupportDirectory, in: .userDomainMask)[0]
        try? FileManager.default.createDirectory(at: dir, withIntermediateDirectories: true)
        url = dir.appendingPathComponent("record.json")
    }

    func load() -> String? {
        queue.sync { try? String(contentsOf: url, encoding: .utf8) }
    }

    func save(_ text: String) {
        queue.async { [url] in
            try? Data(text.utf8).write(to: url, options: .atomic)
        }
    }

    /// アプリが閉じられる前に、書きかけの控えを書き終える。
    func flush() { queue.sync {} }

    #if DEBUG
    func removeForTesting() { queue.sync { try? FileManager.default.removeItem(at: url) } }
    #endif
}
