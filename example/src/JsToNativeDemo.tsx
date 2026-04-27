/**
 * JsToNativeDemo.tsx
 *
 * JS → Native 通信示例组件
 *
 * 演示如何通过 NativeBridge 调用 OpenHarmony 原生方法：
 *   1. showMessage  — 单向通知（无返回值）
 *   2. getDeviceInfo — 异步查询（有返回值）
 *   3. processData   — 传递复杂对象并获取处理结果
 *
 * 二次开发指南：
 *   - 新增原生方法后，在 NativeBridge.ts 中添加封装，然后在本组件中加按钮调用即可。
 *   - 样式统一写在 styles 对象中，便于主题化扩展。
 */

import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';
import NativeBridge from './NativeBridge';

// ─────────────────────────────────────────────
// 类型定义
// ─────────────────────────────────────────────
interface LogEntry {
  id: number;
  time: string;
  message: string;
  type: 'info' | 'success' | 'error';
}

// ─────────────────────────────────────────────
// 工具函数
// ─────────────────────────────────────────────
function makeCreateLog(counterRef: React.MutableRefObject<number>) {
  return function createLog(message: string, type: LogEntry['type'] = 'info'): LogEntry {
    const now = new Date();
    const time = `${now.getHours().toString().padStart(2, '0')}:${now
      .getMinutes()
      .toString()
      .padStart(2, '0')}:${now.getSeconds().toString().padStart(2, '0')}`;
    return { id: ++counterRef.current, time, message, type };
  };
}

// ─────────────────────────────────────────────
// 组件
// ─────────────────────────────────────────────
export default function JsToNativeDemo(): React.JSX.Element {
  // 使用 useRef 维护每个组件实例独立的计数器，避免全局可变状态
  const logIdRef = React.useRef(0);
  const createLog = makeCreateLog(logIdRef);

  const [logs, setLogs] = useState<LogEntry[]>([
    createLog('示例已就绪，点击按钮向原生层发送消息', 'info'),
  ]);
  const [loading, setLoading] = useState(false);

  /** 追加日志条目 */
  function addLog(message: string, type: LogEntry['type'] = 'info') {
    setLogs(prev => [createLog(message, type), ...prev]);
  }

  // ── 按钮处理函数 ──────────────────────────────

  /** 1. 调用 showMessage：向原生层发送单向文本通知 */
  function handleShowMessage() {
    const msg = '你好，原生层！来自 JS 的问候 👋';
    NativeBridge.showMessage(msg);
    addLog(`[showMessage] 已发送：${msg}`, 'success');
  }

  /** 2. 调用 getDeviceInfo：异步获取设备信息 */
  async function handleGetDeviceInfo() {
    setLoading(true);
    try {
      const info = await NativeBridge.getDeviceInfo();
      addLog(`[getDeviceInfo] 返回：${info}`, 'success');
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      addLog(`[getDeviceInfo] 错误：${message}`, 'error');
    } finally {
      setLoading(false);
    }
  }

  /** 3. 调用 processData：传递复杂对象并获取处理结果 */
  async function handleProcessData() {
    setLoading(true);
    const payload: Record<string, unknown> = {
      action: 'analyze',
      board: '19x19',
      turn: 1,
      timestamp: Date.now(),
    };
    try {
      const result = await NativeBridge.processData(payload);
      addLog(`[processData] 输入：${JSON.stringify(payload)}`, 'info');
      addLog(`[processData] 返回：${result}`, 'success');
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      addLog(`[processData] 错误：${message}`, 'error');
    } finally {
      setLoading(false);
    }
  }

  /** 清空日志 */
  function handleClearLogs() {
    logIdRef.current = 0;
    setLogs([createLog('日志已清空', 'info')]);
  }

  // ── 渲染 ──────────────────────────────────────
  return (
    <View style={styles.container}>
      {/* 标题 */}
      <View style={styles.header}>
        <Text style={styles.title}>JS → Native 通信示例</Text>
        <Text style={styles.subtitle}>WeiqiAI · OpenHarmony React Native</Text>
      </View>

      {/* 操作按钮区 */}
      <View style={styles.buttonGroup}>
        <DemoButton
          label="① 发送消息（无返回值）"
          description="showMessage"
          onPress={handleShowMessage}
          disabled={loading}
          color="#4CAF50"
        />
        <DemoButton
          label="② 获取设备信息（异步）"
          description="getDeviceInfo"
          onPress={handleGetDeviceInfo}
          disabled={loading}
          color="#2196F3"
        />
        <DemoButton
          label="③ 传递对象数据（异步）"
          description="processData"
          onPress={handleProcessData}
          disabled={loading}
          color="#9C27B0"
        />
      </View>

      {/* 加载指示 */}
      {loading && (
        <View style={styles.loadingRow}>
          <ActivityIndicator size="small" color="#2196F3" />
          <Text style={styles.loadingText}>等待原生层响应…</Text>
        </View>
      )}

      {/* 日志区 */}
      <View style={styles.logContainer}>
        <View style={styles.logHeader}>
          <Text style={styles.logTitle}>调用日志</Text>
          <TouchableOpacity onPress={handleClearLogs}>
            <Text style={styles.clearBtn}>清空</Text>
          </TouchableOpacity>
        </View>
        <ScrollView style={styles.logScroll}>
          {logs.map(entry => (
            <View key={entry.id} style={styles.logEntry}>
              <Text style={styles.logTime}>{entry.time}</Text>
              <Text
                style={[
                  styles.logMsg,
                  entry.type === 'success' && styles.logSuccess,
                  entry.type === 'error' && styles.logError,
                ]}
              >
                {entry.message}
              </Text>
            </View>
          ))}
        </ScrollView>
      </View>
    </View>
  );
}

// ─────────────────────────────────────────────
// 子组件：操作按钮
// ─────────────────────────────────────────────
interface DemoButtonProps {
  label: string;
  description: string;
  onPress: () => void;
  disabled?: boolean;
  color: string;
}

function DemoButton({ label, description, onPress, disabled, color }: DemoButtonProps) {
  return (
    <TouchableOpacity
      style={[styles.button, { borderLeftColor: color }, disabled && styles.buttonDisabled]}
      onPress={onPress}
      disabled={disabled}
      activeOpacity={0.7}
    >
      <Text style={[styles.buttonLabel, { color }]}>{label}</Text>
      <Text style={styles.buttonDesc}>NativeBridge.{description}()</Text>
    </TouchableOpacity>
  );
}

// ─────────────────────────────────────────────
// 样式
// ─────────────────────────────────────────────
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F7FA',
    paddingTop: 40,
  },
  header: {
    alignItems: 'center',
    paddingVertical: 20,
    backgroundColor: '#1A237E',
  },
  title: {
    fontSize: 20,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  subtitle: {
    fontSize: 13,
    color: '#90CAF9',
    marginTop: 4,
  },
  buttonGroup: {
    padding: 16,
    gap: 10,
  },
  button: {
    backgroundColor: '#FFFFFF',
    borderRadius: 8,
    padding: 14,
    borderLeftWidth: 4,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 3,
  },
  buttonDisabled: {
    opacity: 0.5,
  },
  buttonLabel: {
    fontSize: 15,
    fontWeight: '600',
  },
  buttonDesc: {
    fontSize: 12,
    color: '#9E9E9E',
    marginTop: 2,
    fontFamily: 'monospace',
  },
  loadingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingBottom: 8,
    gap: 8,
  },
  loadingText: {
    color: '#2196F3',
    fontSize: 13,
  },
  logContainer: {
    flex: 1,
    margin: 16,
    marginTop: 0,
    backgroundColor: '#FFFFFF',
    borderRadius: 8,
    overflow: 'hidden',
    elevation: 2,
  },
  logHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 10,
    backgroundColor: '#263238',
  },
  logTitle: {
    color: '#ECEFF1',
    fontWeight: '600',
    fontSize: 13,
  },
  clearBtn: {
    color: '#78909C',
    fontSize: 12,
  },
  logScroll: {
    flex: 1,
    backgroundColor: '#1E272C',
    padding: 8,
  },
  logEntry: {
    flexDirection: 'row',
    paddingVertical: 3,
    gap: 8,
  },
  logTime: {
    color: '#546E7A',
    fontSize: 11,
    fontFamily: 'monospace',
    minWidth: 58,
  },
  logMsg: {
    color: '#B0BEC5',
    fontSize: 12,
    fontFamily: 'monospace',
    flex: 1,
    flexWrap: 'wrap',
  },
  logSuccess: {
    color: '#81C784',
  },
  logError: {
    color: '#E57373',
  },
});
