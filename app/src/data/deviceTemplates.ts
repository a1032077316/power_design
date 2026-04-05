import type {
  DeviceType,
  LoadProperties,
  GeneratorProperties,
  TransformerProperties,
  SwitchProperties,
  DisconnectorProperties,
  BusProperties,
  LineEndProperties,
  Device,
} from '@/types';
import {
  isSinglePortDevice,
  isDualPortDevice,
  DeviceTypeNames,
} from '@/types';

// 设备模板接口
export interface DeviceTemplate {
  type: DeviceType;
  name: string;
  color: string;
  isSinglePort: boolean;
  createDefaultProperties: (stationName: string, cn: string) => any;
}

// 生成8位cn编号
export const generateCN = (): string => {
  return Math.floor(10000000 + Math.random() * 90000000).toString();
};

// 生成连接点编号
export const generateNodeId = (cn: string, port: 'i' | 'j'): string => {
  return `${cn}_${port}`;
};

// 设备模板定义
export const deviceTemplates: DeviceTemplate[] = [
  {
    type: 'load',
    name: '负荷',
    color: '#3b82f6',
    isSinglePort: true,
    createDefaultProperties: (station: string, cn: string): LoadProperties => ({
      station,
      name: `Load_${cn.slice(-4)}`,
      node_i: generateNodeId(cn, 'i'),
      p: '0',
      q: '0',
      v: '1.0',
    }),
  },
  {
    type: 'generator',
    name: '发电机组',
    color: '#10b981',
    isSinglePort: true,
    createDefaultProperties: (station: string, cn: string): GeneratorProperties => ({
      station,
      name: `Gen_${cn.slice(-4)}`,
      node_i: generateNodeId(cn, 'i'),
      p: '0',
      q: '0',
      v: '1.0',
      q_max: '9999',
      q_min: '-9999',
    }),
  },
  {
    type: 'transformer_hv',
    name: '变压器-高压侧',
    color: '#8b5cf6',
    isSinglePort: false,
    createDefaultProperties: (station: string, cn: string): TransformerProperties => ({
      station,
      name: `TransHV_${cn.slice(-4)}`,
      node_i: generateNodeId(cn, 'i'),
      node_j: generateNodeId(cn, 'j'),
      sn: '100',
      vk: '10',
      pk: '0',
      p0: '0',
      i0: '0',
      ratio: '1.0',
      angle: '0',
    }),
  },
  {
    type: 'transformer_lv',
    name: '变压器-低压侧',
    color: '#a78bfa',
    isSinglePort: false,
    createDefaultProperties: (station: string, cn: string): TransformerProperties => ({
      station,
      name: `TransLV_${cn.slice(-4)}`,
      node_i: generateNodeId(cn, 'i'),
      node_j: generateNodeId(cn, 'j'),
      sn: '100',
      vk: '10',
      pk: '0',
      p0: '0',
      i0: '0',
      ratio: '1.0',
      angle: '0',
    }),
  },
  {
    type: 'switch',
    name: '开关',
    color: '#ef4444',
    isSinglePort: false,
    createDefaultProperties: (station: string, cn: string): SwitchProperties => ({
      station,
      name: `Switch_${cn.slice(-4)}`,
      node_i: generateNodeId(cn, 'i'),
      node_j: generateNodeId(cn, 'j'),
      status: 'closed',
      r: '0',
      x: '0',
    }),
  },
  {
    type: 'disconnector',
    name: '刀闸',
    color: '#f59e0b',
    isSinglePort: false,
    createDefaultProperties: (station: string, cn: string): DisconnectorProperties => ({
      station,
      name: `Disc_${cn.slice(-4)}`,
      node_i: generateNodeId(cn, 'i'),
      node_j: generateNodeId(cn, 'j'),
      status: 'closed',
    }),
  },
  {
    type: 'bus',
    name: '母线',
    color: '#06b6d4',
    isSinglePort: true,
    createDefaultProperties: (station: string, cn: string): BusProperties => ({
      station,
      name: `Bus_${cn.slice(-4)}`,
      node_i: generateNodeId(cn, 'i'),
      v: '1.0',
      angle: '0',
      v_max: '1.1',
      v_min: '0.9',
    }),
  },
  {
    type: 'line_end',
    name: '线端',
    color: '#6366f1',
    isSinglePort: false,
    createDefaultProperties: (station: string, cn: string): LineEndProperties => ({
      station,
      name: `Line_${cn.slice(-4)}`,
      node_i: generateNodeId(cn, 'i'),
      node_j: generateNodeId(cn, 'j'),
      r: '0',
      x: '0',
      b: '0',
      rate: '100',
    }),
  },
];

// 获取设备模板
export const getDeviceTemplate = (type: DeviceType): DeviceTemplate | undefined => {
  return deviceTemplates.find((t) => t.type === type);
};

// 验证连接是否合法
export const validateConnection = (
  fromDevice: Device,
  toDevice: Device
): { valid: boolean; message?: string } => {
  // 规则1：不能连接自己
  if (fromDevice.id === toDevice.id) {
    return { valid: false, message: '不能连接到自身' };
  }

  // 规则2：单端设备检查
  if (isSinglePortDevice(fromDevice.type) && fromDevice.connections.length >= 1) {
    return { valid: false, message: `${DeviceTypeNames[fromDevice.type]}只能连接一个设备` };
  }
  if (isSinglePortDevice(toDevice.type) && toDevice.connections.length >= 1) {
    return { valid: false, message: `${DeviceTypeNames[toDevice.type]}只能连接一个设备` };
  }

  // 规则3：双端设备检查（最多2个连接）
  if (isDualPortDevice(fromDevice.type) && fromDevice.connections.length >= 2) {
    return { valid: false, message: `${DeviceTypeNames[fromDevice.type]}已有两个连接` };
  }
  if (isDualPortDevice(toDevice.type) && toDevice.connections.length >= 2) {
    return { valid: false, message: `${DeviceTypeNames[toDevice.type]}已有两个连接` };
  }

  // 规则4：变压器低压侧必须连接到变压器高压侧
  if (fromDevice.type === 'transformer_lv' && toDevice.type !== 'transformer_hv') {
    return { valid: false, message: '变压器低压侧只能连接到变压器高压侧' };
  }
  if (toDevice.type === 'transformer_lv' && fromDevice.type !== 'transformer_hv') {
    return { valid: false, message: '变压器低压侧只能连接到变压器高压侧' };
  }

  return { valid: true };
};

// 检查是否已存在连接
export const connectionExists = (
  connections: { fromDeviceId: string; toDeviceId: string }[],
  fromId: string,
  toId: string
): boolean => {
  return connections.some(
    (c) =>
      (c.fromDeviceId === fromId && c.toDeviceId === toId) ||
      (c.fromDeviceId === toId && c.toDeviceId === fromId)
  );
};

// 获取设备属性字段列表
export const getDevicePropertyFields = (type: DeviceType): string[] => {
  const commonFields = ['station', 'name'];
  
  switch (type) {
    case 'load':
      return [...commonFields, 'node_i', 'p', 'q', 'v'];
    case 'generator':
      return [...commonFields, 'node_i', 'p', 'q', 'v', 'q_max', 'q_min'];
    case 'transformer_hv':
    case 'transformer_lv':
      return [...commonFields, 'node_i', 'node_j', 'sn', 'vk', 'pk', 'p0', 'i0', 'ratio', 'angle'];
    case 'switch':
      return [...commonFields, 'node_i', 'node_j', 'status', 'r', 'x'];
    case 'disconnector':
      return [...commonFields, 'node_i', 'node_j', 'status'];
    case 'bus':
      return [...commonFields, 'node_i', 'v', 'angle', 'v_max', 'v_min'];
    case 'line_end':
      return [...commonFields, 'node_i', 'node_j', 'r', 'x', 'b', 'rate'];
    default:
      return commonFields;
  }
};

// 获取属性中文名称
export const getPropertyLabel = (field: string): string => {
  const labels: Record<string, string> = {
    station: '所属厂站',
    name: '设备名称',
    node_i: '连接点i',
    node_j: '连接点j',
    p: '有功功率(MW)',
    q: '无功功率(MVar)',
    v: '电压(p.u.)',
    q_max: '无功上限',
    q_min: '无功下限',
    sn: '额定容量(MVA)',
    vk: '短路电压(%)',
    pk: '短路损耗(kW)',
    p0: '空载损耗(kW)',
    i0: '空载电流(%)',
    ratio: '变比',
    angle: '相角(°)',
    status: '状态',
    r: '电阻(p.u.)',
    x: '电抗(p.u.)',
    b: '电纳(p.u.)',
    rate: '额定容量(MVA)',
    v_max: '电压上限',
    v_min: '电压下限',
  };
  return labels[field] || field;
};
