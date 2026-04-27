/**
 * Index.ets
 *
 * OpenHarmony 应用入口页面示例
 *
 * 功能：
 *   演示如何在 Harmony 端集成 React Native，并注册 WeiqiAIPackage，
 *   使 JS 层能通过 NativeModules.WeiqiAIModule 调用原生方法。
 *
 * 二次开发指南：
 *   1. 将 getRNPackages() 中的包列表按需扩展。
 *   2. 修改 appKey 以匹配你的 React Native bundle 注册名称（AppRegistry.registerComponent）。
 *   3. initialProps 可用于向 JS 层传递初始化参数。
 *
 * 参考文档：
 *   https://gitee.com/openharmony-sig/ohos_react_native/blob/0.72.5-ohos-5.0-release/docs/zh-cn/两端通讯.md
 */

import {
  RNApp,
  RNOHCorePackage,
  RNPackage,
  RNPackageContext,
} from '@rnoh/react-native-openharmony';
import { WeiqiAIPackage } from '../RNPackages/WeiqiAIPackage';

/**
 * 应用主页面
 * 使用 RNApp 组件渲染 React Native Bundle
 */
@Entry
@Component
struct Index {
  /**
   * 返回应用所需的 RN 包列表
   * 在此处添加所有自定义 Native 模块包
   */
  getRNPackages(ctx: RNPackageContext): RNPackage[] {
    return [
      new RNOHCorePackage(ctx),      // RNOH 核心包（必须）
      new WeiqiAIPackage(ctx),        // WeiqiAI 自定义模块包
    ];
  }

  build() {
    Column() {
      RNApp({
        /**
         * appKey：与 JS 侧 AppRegistry.registerComponent(appKey, ...) 保持一致。
         * 请根据实际注册名称调整，例如 'WeiqiAI' 或 'weiqiAI'。
         */
        appKey: 'WeiqiAI',

        /**
         * initialProps：初始化属性，会作为 props 传入根组件
         * 可用于从 Native 侧向 JS 传递启动参数
         */
        initialProps: {
          platform: 'OpenHarmony',
        },

        /**
         * getRNPackages：注入自定义模块包
         */
        getRNPackages: this.getRNPackages,
      })
    }
    .width('100%')
    .height('100%')
  }
}
