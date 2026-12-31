import { node_process_watcher } from 'node-process-watcher'

import { ElectronAPIEventKeys } from '../../config/constants/main-process'

import { MainWindow } from '../startup/windows/main'

export class CustomProcess {
  private static id: number | null = null
  private static launcherId: number | null = null
  private static name: string | null = null
  private static isRunning = false

  static init() {
    if (!CustomProcess.name) {
      return
    }

    node_process_watcher.on('custom-process', (list) => {
      const filtered = list.find(
        (item) => item.name === CustomProcess.name
      )
      const isRunning = filtered !== undefined

      CustomProcess.id = filtered?.id ?? null
      CustomProcess.launcherId =
        list.find((item) => item.name === 'FortniteLauncher.exe')?.id ??
        null
      CustomProcess.isRunning = isRunning

      MainWindow.instance.webContents.send(
        ElectronAPIEventKeys.CustomProcessStatus,
        CustomProcess.isRunning
      )
    })
  }

  static kill() {
    // When Easy Anti-Cheat fails, the game never starts: only the launcher
    // and its anti-cheat error window (a child process) are running
    const id = CustomProcess.id ?? CustomProcess.launcherId

    if (id === null) {
      return
    }

    node_process_watcher.kill_process(id, true)
  }

  static setName(value: string, restart?: boolean) {
    if (value === CustomProcess.name) {
      return
    }

    CustomProcess.name = value

    if (restart) {
      CustomProcess.destroy()
      CustomProcess.init()
    }
  }

  static destroy() {
    CustomProcess.id = null
    CustomProcess.launcherId = null
    CustomProcess.name = null
    CustomProcess.isRunning = false
    node_process_watcher.close('custom-process')
  }
}
