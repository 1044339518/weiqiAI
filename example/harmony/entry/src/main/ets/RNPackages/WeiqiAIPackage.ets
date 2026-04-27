/**
 * WeiqiAIPackage.ets
 *
 * 原生模块注册包（ArkTS / OpenHarmony）
 *
 * 功能：
 *   将 WeiqiAIModule 注册到 React Native 运行时，
 *   使 JS 层能够通过 NativeModules.WeiqiAIModule 访问原生方法。
 *
 * 使用方式：
 *   在 Harmony 应用入口（例如 EntryAbility.ets 或 ArkTSBridge.ets）中
 *   将 WeiqiAIPackage 加入 RNPackage 列表：
 *
 *   ```typescript
 *   import { WeiqiAIPackage } from './RNPackages/WeiqiAIPackage';
 *
 *   // 在 getRNPackages() 中返回：
 *   getRNPackages(ctx: RNPackageContext): RNPackage[] {
 *     return [
 *       new RNOHCorePackage(ctx),
 *       new WeiqiAIPackage(ctx),  // ← 注册本包
 *     ];
 *   }
 *   ```
 *
 * 二次开发指南：
 *   - 如需注册更多 TurboModule，在 createTurboModulesFactory() 中追加即可。
 *   - 如需注册 ViewManager（原生组件），在 createDescriptorWrapperFactoryByDescriptorType() 中追加。
 *
 * 参考文档：
 *   https://gitee.com/openharmony-sig/ohos_react_native/blob/0.72.5-ohos-5.0-release/docs/zh-cn/两端通讯.md
 */

import {
  RNPackage,
  TurboModulesFactory,
  RNPackageContext,
} from '@rnoh/react-native-openharmony/ts';
import { TM } from '@rnoh/react-native-openharmony/generated/ts';
import { WeiqiAIModule } from '../turbomodules/WeiqiAIModule';

/**
 * WeiqiAI TurboModules 工厂
 * 根据模块名称创建对应的 TurboModule 实例
 */
class WeiqiAITurboModulesFactory extends TurboModulesFactory {
  createTurboModule(name: string): TM.TurboModule | null {
    if (name === WeiqiAIModule.NAME) {
      return new WeiqiAIModule(this.ctx);
    }
    return null;
  }

  hasTurboModule(name: string): boolean {
    return name === WeiqiAIModule.NAME;
  }
}

/**
 * WeiqiAIPackage
 * 对外暴露的包入口，在应用初始化时注册到 RN 运行时
 */
export class WeiqiAIPackage extends RNPackage {
  createTurboModulesFactory(ctx: RNPackageContext): TurboModulesFactory {
    return new WeiqiAITurboModulesFactory(ctx);
  }
}
