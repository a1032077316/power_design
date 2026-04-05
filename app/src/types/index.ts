// 电网厂站设备类型
export type DeviceType =
  | 'load'           // 负荷
  | 'generator'      // 发电机组
  | 'transformer_hv' // 两卷变压器高压侧
  | 'transformer_lv' // 两卷变压器低压侧
  | 'switch'         // 开关
  | 'disconnector'   // 刀闸
  | 'bus'            // 母线
  | 'line_end';      // 线端

// 设备类型名称映射
export const DeviceTypeNames: Record<DeviceType, string> = {
  load: '负荷',
  generator: '发电机组',
  transformer_hv: '两卷变压器-高压侧',
  transformer_lv: '两卷变压器-低压侧',
  switch: '开关',
  disconnector: '刀闸',
  bus: '母线',
  line_end: '线端',
};

// 单端设备类型（只能连接一个设备）
export const SinglePortDevices: DeviceType[] = ['bus', 'load', 'generator'];

// 双端设备类型
export const DualPortDevices: DeviceType[] = [
  'transformer_hv',
  'transformer_lv',
  'switch',
  'disconnector',
  'line_end',
];

// 判断是否为单端设备
export const isSinglePortDevice = (type: DeviceType): boolean => {
  return SinglePortDevices.includes(type);
};

// 判断是否为双端设备
export const isDualPortDevice = (type: DeviceType): boolean => {
  return DualPortDevices.includes(type);
};

// ========== 设备属性定义 ==========

// 共有属性
interface BaseProperties {
  station: string;    // 所属厂站
  name: string;       // 设备名称
}

// 单连接点设备属性
interface SinglePortProperties extends BaseProperties {
  node_i: string;     // 连接点编号
}

// 双连接点设备属性
interface DualPortProperties extends BaseProperties {
  node_i: string;     // 连接点i
  node_j: string;     // 连接点j
}

// 负荷属性
export interface LoadProperties extends SinglePortProperties {
  p: string;          // 有功功率
  q: string;          // 无功功率
  v: string;          // 电压
}

// 发电机组属性
export interface GeneratorProperties extends SinglePortProperties {
  p: string;          // 有功出力
  q: string;          // 无功出力
  v: string;          // 机端电压
  q_max: string;      // 无功上限
  q_min: string;      // 无功下限
}

// 变压器属性（高压侧和低压侧共用）
export interface TransformerProperties extends DualPortProperties {
  sn: string;         // 额定容量
  vk: string;         // 短路电压百分比
  pk: string;         // 短路损耗
  p0: string;         // 空载损耗
  i0: string;         // 空载电流百分比
  ratio: string;      // 变比
  angle: string;      // 相角
}

// 开关属性
export interface SwitchProperties extends DualPortProperties {
  status: string;     // 开关状态 (closed/open)
  r: string;          // 电阻
  x: string;          // 电抗
}

// 刀闸属性
export interface DisconnectorProperties extends DualPortProperties {
  status: string;     // 刀闸状态 (closed/open)
}

// 母线属性
export interface BusProperties extends SinglePortProperties {
  v: string;          // 电压幅值
  angle: string;      // 电压相角
  v_max: string;      // 电压上限
  v_min: string;      // 电压下限
}

// 线端属性
export interface LineEndProperties extends DualPortProperties {
  r: string;          // 电阻
  x: string;          // 电抗
  b: string;          // 电纳
  rate: string;       // 额定容量
}

// 设备属性联合类型
export type DeviceProperties =
  | LoadProperties
  | GeneratorProperties
  | TransformerProperties
  | SwitchProperties
  | DisconnectorProperties
  | BusProperties
  | LineEndProperties;

// 设备定义
export interface Device {
  id: string;
  type: DeviceType;
  x: number;
  y: number;
  properties: DeviceProperties;
  cn: string; // 8位数字连接点标识
  connections: string[]; // 连接的设备ID列表
}

// 连接定义
export interface Connection {
  id: string;
  fromDeviceId: string;
  toDeviceId: string;
}

// 选中状态
export interface SelectionState {
  selectedDeviceId: string | null;
  selectedConnectionId: string | null;
}
