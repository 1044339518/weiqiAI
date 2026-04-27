/**
 * NativeBridge.ts
 *
 * JS 端 NativeModules 封装模块
 *
 * 功能：
 *   通过 React Native 的 NativeModules 机制向 OpenHarmony 原生层发送消息/调用方法。
 *
 * 使用方式：
 *   import NativeBridge from './NativeBridge';
 *   NativeBridge.showMessage('Hello Native!');
 *   const result = await NativeBridge.getDeviceInfo();
 *
 * 二次开发指南：
 *   1. 在 WeiqiAIModule.ets（原生侧）新增方法。
 *   2. 在 WeiqiAIModuleSpec 接口中添加对应的方法签名。
 *   3. 在本文件 NativeBridgeAPI 接口及 NativeBridge 对象中添加对应的封装调用。
 *   4. 调用时可直接使用 NativeBridge.新方法名(...) 触发原生逻辑。
 *
 * 参考文档：
 *   https://gitee.com/openharmony-sig/ohos_react_native/blob/0.72.5-ohos-5.0-release/docs/zh-cn/两端通讯.md
 */

import { NativeModules } from 'react-native';

/**
 * 原生模块方法签名接口
 * 与 WeiqiAIModule.ets 中导出的方法保持一致
 */
interface WeiqiAIModuleSpec {
  /**
   * 向原生层发送一条文本消息
   * @param message - 要传递给原生的字符串
   */
  showMessage(message: string): void;

  /**
   * 获取原生设备信息（异步）
   * @returns Promise<string> - 返回设备信息描述字符串
   */
  getDeviceInfo(): Promise<string>;

  /**
   * 向原生层传递数据对象（异步）
   * @param data - 任意可序列化对象
   * @returns Promise<string> - 原生处理结果
   */
  processData(data: Record<string, unknown>): Promise<string>;
}

// 从 NativeModules 中取出原生模块
// 模块名称需与 WeiqiAIModule.ets 中 getName() 返回值一致
const { WeiqiAIModule } = NativeModules as { WeiqiAIModule: WeiqiAIModuleSpec };

if (!WeiqiAIModule) {
  console.warn(
    '[NativeBridge] WeiqiAIModule 未找到，请确认原生模块已正确注册。' +
    '参考 WeiqiAIPackage.ets 完成注册流程。'
  );
}

/**
 * NativeBridgeAPI
 * 对外暴露的 JS→Native 调用接口，统一做空值保护与错误处理
 */
export interface NativeBridgeAPI {
  showMessage(message: string): void;
  getDeviceInfo(): Promise<string>;
  processData(data: Record<string, unknown>): Promise<string>;
}

const NativeBridge: NativeBridgeAPI = {
  /**
   * 调用原生 showMessage 方法
   * 示例：NativeBridge.showMessage('你好，原生层！');
   */
  showMessage(message: string): void {
    if (!WeiqiAIModule) {
      console.error('[NativeBridge] showMessage: 原生模块未加载');
      return;
    }
    WeiqiAIModule.showMessage(message);
  },

  /**
   * 异步获取设备信息
   * 示例：const info = await NativeBridge.getDeviceInfo();
   */
  getDeviceInfo(): Promise<string> {
    if (!WeiqiAIModule) {
      return Promise.reject(new Error('[NativeBridge] getDeviceInfo: 原生模块未加载'));
    }
    return WeiqiAIModule.getDeviceInfo();
  },

  /**
   * 向原生层传递数据并获取处理结果
   * 示例：const result = await NativeBridge.processData({ key: 'value' });
   */
  processData(data: Record<string, unknown>): Promise<string> {
    if (!WeiqiAIModule) {
      return Promise.reject(new Error('[NativeBridge] processData: 原生模块未加载'));
    }
    return WeiqiAIModule.processData(data);
  },
};

export default NativeBridge;
