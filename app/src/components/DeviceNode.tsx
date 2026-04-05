import Draggable from 'react-draggable';
import type { Device } from '@/types';
import { isSinglePortDevice, DeviceTypeNames } from '@/types';
import { getDeviceTemplate } from '@/data/deviceTemplates';
import { DeviceIcon } from './DeviceIcon';
import { cn } from '@/lib/utils';
import { useRef } from 'react';

interface DeviceNodeProps {
  device: Device;
  isSelected: boolean;
  onSelect: (deviceId: string) => void;
  onPositionChange: (deviceId: string, x: number, y: number) => void;
  onConnectionStart: (deviceId: string, e: React.MouseEvent) => void;
  onConnectionEnd: (deviceId: string) => void;
}

export const DeviceNode: React.FC<DeviceNodeProps> = ({
  device,
  isSelected,
  onSelect,
  onPositionChange,
  onConnectionStart,
  onConnectionEnd,
}) => {
  const template = getDeviceTemplate(device.type);
  const nodeRef = useRef<HTMLDivElement>(null);
  const isSinglePort = isSinglePortDevice(device.type);
  
  // 计算连接状态
  const connectionCount = device.connections.length;
  const maxConnections = isSinglePort ? 1 : 2;
  const isFullyConnected = connectionCount >= maxConnections;

  const handleDrag = (_e: unknown, data: { x: number; y: number }) => {
    onPositionChange(device.id, data.x, data.y);
  };

  const handleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    onSelect(device.id);
  };

  const handleConnectionPointMouseDown = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (isFullyConnected) {
      return; // 已满连接，不允许新连接
    }
    onConnectionStart(device.id, e);
  };

  const handleConnectionPointMouseUp = (e: React.MouseEvent) => {
    e.stopPropagation();
    onConnectionEnd(device.id);
  };

  return (
    <Draggable
      position={{ x: device.x, y: device.y }}
      onDrag={handleDrag}
      onStop={handleDrag}
      bounds="parent"
      nodeRef={nodeRef}
    >
      <div
        ref={nodeRef}
        className={cn(
          'absolute flex flex-col items-center gap-1 p-3 rounded-xl border-2 bg-white shadow-sm transition-all duration-200 cursor-move select-none',
          isSelected
            ? 'border-blue-500 shadow-lg ring-2 ring-blue-100'
            : 'border-slate-200 hover:border-slate-300 hover:shadow-md'
        )}
        onClick={handleClick}
        style={{ minWidth: 110 }}
      >
        {/* 连接状态指示器 */}
        <div className="absolute -top-1.5 -right-1.5">
          <div 
            className={cn(
              'w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold text-white',
              isFullyConnected ? 'bg-green-500' : 'bg-amber-500'
            )}
            title={isFullyConnected ? '连接已满' : `连接数: ${connectionCount}/${maxConnections}`}
          >
            {connectionCount}
          </div>
        </div>

        {/* 连接点 - 上方 */}
        <div
          className={cn(
            'absolute -top-2 left-1/2 -translate-x-1/2 w-4 h-4 rounded-full border-2 border-white shadow-sm cursor-crosshair transition-all',
            isFullyConnected 
              ? 'bg-slate-300 cursor-not-allowed' 
              : 'bg-slate-400 hover:bg-blue-500 hover:scale-125'
          )}
          onMouseDown={handleConnectionPointMouseDown}
          onMouseUp={handleConnectionPointMouseUp}
          title={isFullyConnected ? '连接已满' : '拖拽连接'}
        />
        
        {/* 连接点 - 左侧（仅双端设备） */}
        {!isSinglePort && (
          <div
            className={cn(
              'absolute top-1/2 -left-2 -translate-y-1/2 w-4 h-4 rounded-full border-2 border-white shadow-sm cursor-crosshair transition-all',
              isFullyConnected 
                ? 'bg-slate-300 cursor-not-allowed' 
                : 'bg-slate-400 hover:bg-blue-500 hover:scale-125'
            )}
            onMouseDown={handleConnectionPointMouseDown}
            onMouseUp={handleConnectionPointMouseUp}
            title={isFullyConnected ? '连接已满' : '拖拽连接'}
          />
        )}

        {/* 设备图标 */}
        <div
          className="w-12 h-12 rounded-xl flex items-center justify-center"
          style={{ backgroundColor: `${template?.color}15` }}
        >
          <DeviceIcon
            type={device.type}
            size={28}
            color={template?.color || '#3b82f6'}
          />
        </div>

        {/* 设备名称 */}
        <div className="text-center">
          <p className="text-xs font-semibold text-slate-700 truncate max-w-[90px]">
            {device.properties.name}
          </p>
          <p className="text-[10px] text-slate-400 mt-0.5">
            {DeviceTypeNames[device.type]}
          </p>
          <p className="text-[9px] text-slate-300 font-mono">
            {device.cn}
          </p>
        </div>

        {/* 连接点 - 右侧（仅双端设备） */}
        {!isSinglePort && (
          <div
            className={cn(
              'absolute top-1/2 -right-2 -translate-y-1/2 w-4 h-4 rounded-full border-2 border-white shadow-sm cursor-crosshair transition-all',
              isFullyConnected 
                ? 'bg-slate-300 cursor-not-allowed' 
                : 'bg-slate-400 hover:bg-blue-500 hover:scale-125'
            )}
            onMouseDown={handleConnectionPointMouseDown}
            onMouseUp={handleConnectionPointMouseUp}
            title={isFullyConnected ? '连接已满' : '拖拽连接'}
          />
        )}

        {/* 连接点 - 下方 */}
        <div
          className={cn(
            'absolute -bottom-2 left-1/2 -translate-x-1/2 w-4 h-4 rounded-full border-2 border-white shadow-sm cursor-crosshair transition-all',
            isFullyConnected 
              ? 'bg-slate-300 cursor-not-allowed' 
              : 'bg-slate-400 hover:bg-blue-500 hover:scale-125'
          )}
          onMouseDown={handleConnectionPointMouseDown}
          onMouseUp={handleConnectionPointMouseUp}
          title={isFullyConnected ? '连接已满' : '拖拽连接'}
        />
      </div>
    </Draggable>
  );
};

export default DeviceNode;
