# JS → Native 通信示例

> **weiqiAI** · OpenHarmony React Native 两端通信 Demo

本目录演示如何在 OpenHarmony React Native 项目中实现 **JS 调用 Native 方法**，参考 [两端通讯官方文档](https://gitee.com/openharmony-sig/ohos_react_native/blob/0.72.5-ohos-5.0-release/docs/zh-cn/%E4%B8%A4%E7%AB%AF%E9%80%9A%E8%AE%AF.md)。

---

## 目录结构

```
example/
├── src/
│   ├── NativeBridge.ts          # JS 端：NativeModules 封装（对外统一调用入口）
│   └── JsToNativeDemo.tsx       # JS 端：React 组件示例，展示三种调用方式
└── harmony/
    └── entry/src/main/ets/
        ├── turbomodules/
        │   └── WeiqiAIModule.ets     # Native 端：原生方法实现（ArkTS）
        ├── RNPackages/
        │   └── WeiqiAIPackage.ets   # Native 端：模块注册包
        └── pages/
            └── Index.ets            # Native 端：应用入口页面，注册 RN 包
```

---

## 通信流程

```
JS 组件 (JsToNativeDemo.tsx)
    │
    ▼  调用封装 API
NativeBridge.ts
    │
    ▼  通过 NativeModules.WeiqiAIModule
React Native Bridge（RNOH 内部）
    │
    ▼  路由到对应 TurboModule
WeiqiAIModule.ets（ArkTS 原生实现）
```

---

## 已实现的 Native 方法

| 方法 | 类型 | 说明 |
|------|------|------|
| `showMessage(message: string)` | 同步，无返回值 | 向原生层发送文本消息 |
| `getDeviceInfo()` | 异步，返回 `Promise<string>` | 获取设备信息 |
| `processData(data: object)` | 异步，返回 `Promise<string>` | 传递对象并获取处理结果 |

---

## 快速集成步骤

### 1. JS 侧引入

```typescript
import NativeBridge from './NativeBridge';

// 发送消息（无需等待返回）
NativeBridge.showMessage('Hello Native!');

// 异步获取设备信息
const info = await NativeBridge.getDeviceInfo();

// 传递数据对象
const result = await NativeBridge.processData({ action: 'analyze', board: '19x19' });
```

### 2. Native 侧注册（一次性配置）

在 `harmony/entry/src/main/ets/pages/Index.ets` 中，将 `WeiqiAIPackage` 加入包列表：

```typescript
import { WeiqiAIPackage } from '../RNPackages/WeiqiAIPackage';

getRNPackages(ctx: RNPackageContext): RNPackage[] {
  return [
    new RNOHCorePackage(ctx),
    new WeiqiAIPackage(ctx),  // ← 确保已添加
  ];
}
```

---

## 二次开发指南

### 新增一个 Native 方法

**步骤 1：** 在 `WeiqiAIModule.ets` 中实现方法：

```typescript
// 同步方法示例
add(a: number, b: number): number {
  return a + b;
}

// 异步方法示例
fetchData(url: string): Promise<string> {
  return new Promise((resolve) => {
    // 调用 OH 系统 API...
    resolve('data');
  });
}
```

**步骤 2：** 在 `NativeBridge.ts` 的 `WeiqiAIModuleSpec` 接口中添加签名：

```typescript
interface WeiqiAIModuleSpec {
  // ...现有方法
  add(a: number, b: number): number;
  fetchData(url: string): Promise<string>;
}
```

**步骤 3：** 在 `NativeBridge` 导出对象中添加封装：

```typescript
const NativeBridge: NativeBridgeAPI = {
  // ...现有方法
  add(a, b) { return WeiqiAIModule.add(a, b); },
  fetchData(url) { return WeiqiAIModule.fetchData(url); },
};
```

**步骤 4：** 在 `JsToNativeDemo.tsx` 中添加按钮演示（可选）。

> **无需修改 `WeiqiAIPackage.ets`**，所有 `WeiqiAIModule` 的方法会自动暴露给 JS 层。

---

## 注意事项

- 原生方法参数和返回值必须是 **可序列化类型**（string、number、boolean、object、array）。
- 耗时操作（网络请求、文件 IO）应在 ArkTS 的 `taskpool` 或 `worker` 中执行，避免阻塞 UI 线程。
- 模块名 `WeiqiAIModule.NAME` 须与 JS 侧 `NativeModules.WeiqiAIModule` 的键名**完全一致**。
- 本示例不影响主体业务代码，可安全集成或删除。
