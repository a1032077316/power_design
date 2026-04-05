import type { DeviceType } from '@/types';
import { 
  Zap, 
  Battery, 
  Cpu, 
  Power, 
  ToggleLeft, 
  Scissors, 
  GitBranch, 
  ArrowRight 
} from 'lucide-react';

interface DeviceIconProps {
  type: DeviceType;
  size?: number;
  color?: string;
  className?: string;
}

const iconMap: Record<DeviceType, React.ElementType> = {
  load: Battery,           // 负荷 - 电池图标
  generator: Zap,          // 发电机组 - 闪电图标
  transformer_hv: Cpu,     // 变压器高压侧 - CPU图标
  transformer_lv: Power,   // 变压器低压侧 - 电源图标
  switch: ToggleLeft,      // 开关 - 开关图标
  disconnector: Scissors,  // 刀闸 - 剪刀图标
  bus: GitBranch,          // 母线 - 分支图标
  line_end: ArrowRight,    // 线端 - 箭头图标
};

export const DeviceIcon: React.FC<DeviceIconProps> = ({ 
  type, 
  size = 24, 
  color = '#3b82f6',
  className = '' 
}) => {
  const IconComponent = iconMap[type];
  
  if (!IconComponent) {
    return <div className={`w-${size} h-${size} bg-gray-300 rounded ${className}`} />;
  }

  return (
    <IconComponent 
      size={size} 
      color={color} 
      className={className}
      style={{ minWidth: size, minHeight: size }}
    />
  );
};

export default DeviceIcon;
