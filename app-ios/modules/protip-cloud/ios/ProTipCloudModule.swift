import ExpoModulesCore
import Foundation

private let backupPrefix = "protip365-backup-"

private func failure(_ code: String, _ message: String) -> Exception {
  Exception(name: "ProTipCloudException", description: message, code: code)
}

/// Files live in the app's own iCloud container. The container is not declared
/// public, so the backups do not show up in the Files app.
public class ProTipCloudModule: Module {
  private let work = DispatchQueue(label: "com.protip365.cloud", qos: .userInitiated)
  private var searches: [UUID: BackupSearch] = [:]

  public func definition() -> ModuleDefinition {
    Name("ProTipCloud")

    // Resolves true once iCloud has the file, false when it is still waiting to upload.
    AsyncFunction("save") { (name: String, contents: String) -> Bool in
      let target = try Self.file(name)
      var coordinationError: NSError?
      var writeError: Error?
      NSFileCoordinator().coordinate(writingItemAt: target, options: .forReplacing, error: &coordinationError) { url in
        do {
          try Data(contents.utf8).write(to: url, options: .atomic)
        } catch {
          writeError = error
        }
      }
      if let error = writeError ?? coordinationError {
        throw failure("cloud_failed", error.localizedDescription)
      }
      let deadline = Date().addingTimeInterval(15)
      while Date() < deadline {
        var url = target
        url.removeAllCachedResourceValues()
        let state = try? url.resourceValues(forKeys: [.ubiquitousItemIsUploadedKey, .ubiquitousItemUploadingErrorKey])
        if state?.ubiquitousItemIsUploaded == true {
          return true
        }
        if let error = state?.ubiquitousItemUploadingError, error.code == NSUbiquitousFileNotUploadedDueToQuotaError {
          try? FileManager.default.removeItem(at: target)
          throw failure("cloud_full", error.localizedDescription)
        }
        Thread.sleep(forTimeInterval: 0.3)
      }
      return false
    }.runOnQueue(work)

    AsyncFunction("list") { (promise: Promise) in
      // The container lookup can block, so it stays off the main thread.
      self.work.async {
        do {
          _ = try Self.documents()
        } catch {
          promise.reject(error)
          return
        }
        DispatchQueue.main.async {
          let id = UUID()
          let search = BackupSearch { names in
            self.searches[id] = nil
            promise.resolve(names)
          }
          self.searches[id] = search
          search.start()
        }
      }
    }

    AsyncFunction("read") { (name: String) -> String in
      let target = try Self.file(name)
      do {
        try FileManager.default.startDownloadingUbiquitousItem(at: target)
      } catch {
        throw failure("cloud_offline", error.localizedDescription)
      }
      let deadline = Date().addingTimeInterval(45)
      while true {
        var url = target
        url.removeAllCachedResourceValues()
        let state = try? url.resourceValues(forKeys: [.ubiquitousItemDownloadingStatusKey, .ubiquitousItemDownloadingErrorKey])
        if state?.ubiquitousItemDownloadingStatus == .current {
          break
        }
        if state?.ubiquitousItemDownloadingError != nil || Date() > deadline {
          throw failure("cloud_offline", "The backup could not be downloaded")
        }
        Thread.sleep(forTimeInterval: 0.3)
      }
      var coordinationError: NSError?
      var readError: Error?
      var contents = ""
      NSFileCoordinator().coordinate(readingItemAt: target, options: [], error: &coordinationError) { url in
        do {
          contents = try String(contentsOf: url, encoding: .utf8)
        } catch {
          readError = error
        }
      }
      if let error = readError ?? coordinationError {
        throw failure("cloud_failed", error.localizedDescription)
      }
      return contents
    }.runOnQueue(work)

    OnDestroy {
      DispatchQueue.main.async {
        self.searches.values.forEach { $0.cancel() }
        self.searches.removeAll()
      }
    }
  }

  private static func documents() throws -> URL {
    guard FileManager.default.ubiquityIdentityToken != nil,
      let container = FileManager.default.url(forUbiquityContainerIdentifier: nil) else {
      throw failure("cloud_off", "iCloud is not available")
    }
    let folder = container.appendingPathComponent("Documents", isDirectory: true)
    do {
      try FileManager.default.createDirectory(at: folder, withIntermediateDirectories: true)
    } catch {
      throw failure("cloud_failed", error.localizedDescription)
    }
    return folder
  }

  private static func file(_ name: String) throws -> URL {
    guard name.hasPrefix(backupPrefix), name.hasSuffix(".json"), !name.contains("/"), !name.contains("..") else {
      throw failure("cloud_failed", "Unexpected backup name")
    }
    return try documents().appendingPathComponent(name)
  }
}

/// Asks iCloud which backups exist, including ones a new phone has not downloaded.
/// Used on the main thread only.
private final class BackupSearch {
  private let query = NSMetadataQuery()
  private var observers: [NSObjectProtocol] = []
  private var done: (([String]) -> Void)?

  init(done: @escaping ([String]) -> Void) {
    self.done = done
  }

  func start() {
    query.searchScopes = [NSMetadataQueryUbiquitousDocumentsScope]
    query.predicate = NSPredicate(format: "%K BEGINSWITH %@", NSMetadataItemFSNameKey, backupPrefix)
    let center = NotificationCenter.default
    observers.append(center.addObserver(forName: .NSMetadataQueryDidFinishGathering, object: query, queue: .main) { [weak self] _ in
      guard let self else { return }
      if self.names().isEmpty {
        // A new phone can answer "nothing" before iCloud has caught up.
        DispatchQueue.main.asyncAfter(deadline: .now() + 8) { [weak self] in self?.finish() }
      } else {
        self.finish()
      }
    })
    observers.append(center.addObserver(forName: .NSMetadataQueryDidUpdate, object: query, queue: .main) { [weak self] _ in
      guard let self, !self.names().isEmpty else { return }
      self.finish()
    })
    DispatchQueue.main.asyncAfter(deadline: .now() + 20) { [weak self] in self?.finish() }
    if !query.start() {
      finish()
    }
  }

  func cancel() {
    done = nil
    stop()
  }

  private func names() -> [String] {
    query.disableUpdates()
    defer { query.enableUpdates() }
    return query.results.compactMap { ($0 as? NSMetadataItem)?.value(forAttribute: NSMetadataItemFSNameKey) as? String }
  }

  private func finish() {
    guard let done else { return }
    self.done = nil
    let found = names()
    stop()
    done(found)
  }

  private func stop() {
    query.stop()
    observers.forEach { NotificationCenter.default.removeObserver($0) }
    observers.removeAll()
  }
}
