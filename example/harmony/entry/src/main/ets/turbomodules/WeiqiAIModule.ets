/**
 * WeiqiAIModule.ets
 *
 * Native 侧模块实现（ArkTS / OpenHarmony）
 *
 * 功能：
 *   实现供 JS 层通过 NativeModules 调用的原生方法。
 *   每个方法均已注释说明其作用与参数类型。
 *
 * 二次开发指南：
 *   1. 在本类中新增方法（遵循 TurboModule 规范，参数/返回值须为可序列化类型）。
 *   2. 在 JS 侧的 NativeBridge.ts → WeiqiAIModuleSpec 接口中添加对应签名。
 *   3. 在 NativeBridge.ts 的导出对象中添加封装调用。
 *   4. 无需修改 WeiqiAIPackage.ets，模块已自动注册。
 *
 * 参考文档：
 *   https://gitee.com/openharmony-sig/ohos_react_native/blob/0.72.5-ohos-5.0-release/docs/zh-cn/两端通讯.md
 *
 * 注意事项：
 *   - 本文件运行于 OpenHarmony 环境，依赖 @rnoh/react-native-openharmony 包。
 *   - 异步方法须返回 Promise<T>，同步方法直接返回值。
 *   - 请勿在 UI 线程执行耗时操作，应使用 taskpool 或 worker。
 */

import { TurboModule } from '@rnoh/react-native-openharmony/ts';
import { TM } from '@rnoh/react-native-openharmony/generated/ts';

export class WeiqiAIModule extends TurboModule implements TM.WeiqiAIModule.Spec {

  /**
   * 返回模块注册名称
   * 须与 JS 侧 NativeModules.WeiqiAIModule 中的键名一致
   */
  static readonly NAME = 'WeiqiAIModule';

  // ─────────────────────────────────────────────────────────────
  // 公开方法（供 JS 调用）
  // ─────────────────────────────────────────────────────────────

  /**
   * 接收来自 JS 的文本消息并在 Native 侧处理
   *
   * JS 调用示例：
   *   NativeBridge.showMessage('你好，原生层！');
   *
   * @param message - JS 传入的字符串消息
   */
  showMessage(message: string): void {
    console.info(`[WeiqiAIModule] showMessage 收到消息：${message}`);
    // TODO: 在此处添加实际业务逻辑，例如弹出系统通知、写入日志等
  }

  /**
   * 获取当前设备基本信息并返回给 JS
   *
   * JS 调用示例：
   *   const info = await NativeBridge.getDeviceInfo();
   *
   * @returns Promise<string> - 设备信息描述字符串
   */
  getDeviceInfo(): Promise<string> {
    return new Promise<string>((resolve) => {
      // 实际项目中可使用 @ohos.deviceInfo 获取真实设备信息
      const info = JSON.stringify({
        platform: 'OpenHarmony',
        sdkVersion: '5.0',
        module: WeiqiAIModule.NAME,
      });
      console.info(`[WeiqiAIModule] getDeviceInfo 返回：${info}`);
      resolve(info);
    });
  }

  /**
   * 接收来自 JS 的数据对象，进行处理后返回结果字符串
   *
   * JS 调用示例：
   *   const result = await NativeBridge.processData({ action: 'analyze', board: '19x19' });
   *
   * @param data - JS 传入的可序列化对象（Record<string, Object>）
   * @returns Promise<string> - 处理结果描述
   */
  processData(data: Record<string, Object>): Promise<string> {
    return new Promise<string>((resolve, reject) => {
      try {
        console.info(`[WeiqiAIModule] processData 收到数据：${JSON.stringify(data)}`);
        // TODO: 在此处添加实际数据处理逻辑（例如棋局分析、AI 推理等）
        const result = `已处理 ${Object.keys(data).length} 个字段，action="${data['action'] ?? 'unknown'}"`;
        resolve(result);
      } catch (err) {
        console.error(`[WeiqiAIModule] processData 处理失败：${err}`);
        reject(new Error(`processData 处理失败：${err}`));
      }
    });
  }
}
