import React from 'react';
import type { Connection, Device } from '@/types';

interface ConnectionLineProps {
  connection: Connection;
  fromDevice: Device;
  toDevice: Device;
  isSelected: boolean;
  onSelect: (connectionId: string) => void;
}

export const ConnectionLine: React.FC<ConnectionLineProps> = ({
  connection,
  fromDevice,
  toDevice,
  isSelected,
  onSelect,
}) => {
  // 计算设备中心点
  const fromX = fromDevice.x + 50; // 设备宽度约100，中心为50
  const fromY = fromDevice.y + 50; // 设备高度约100，中心为50
  const toX = toDevice.x + 50;
  const toY = toDevice.y + 50;

  // 计算连线角度和长度
  const deltaX = toX - fromX;
  const deltaY = toY - fromY;
  const length = Math.sqrt(deltaX * deltaX + deltaY * deltaY);
  const angle = (Math.atan2(deltaY, deltaX) * 180) / Math.PI;

  const handleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    onSelect(connection.id);
  };

  return (
    <div
      className="absolute pointer-events-none"
      style={{
        left: fromX,
        top: fromY,
        width: length,
        height: 2,
        transform: `rotate(${angle}deg)`,
        transformOrigin: '0 50%',
        zIndex: 0,
      }}
    >
      {/* 连线主体 */}
      <div
        className={`w-full h-full pointer-events-auto cursor-pointer transition-all duration-200 ${
          isSelected
            ? 'bg-blue-500'
            : 'bg-slate-300 hover:bg-slate-400'
        }`}
        style={{ height: isSelected ? 3 : 2 }}
        onClick={handleClick}
      />
      
      {/* 选中时的动画效果 */}
      {isSelected && (
        <div
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-3 h-3 bg-blue-500 rounded-full animate-pulse"
        />
      )}
    </div>
  );
};

// 临时连线（拖拽中）
interface TempConnectionLineProps {
  startX: number;
  startY: number;
  endX: number;
  endY: number;
}

export const TempConnectionLine: React.FC<TempConnectionLineProps> = ({
  startX,
  startY,
  endX,
  endY,
}) => {
  const deltaX = endX - startX;
  const deltaY = endY - startY;
  const length = Math.sqrt(deltaX * deltaX + deltaY * deltaY);
  const angle = (Math.atan2(deltaY, deltaX) * 180) / Math.PI;

  return (
    <div
      className="absolute pointer-events-none"
      style={{
        left: startX,
        top: startY,
        width: length,
        height: 2,
        transform: `rotate(${angle}deg)`,
        transformOrigin: '0 50%',
        zIndex: 100,
      }}
    >
      <div className="w-full h-full bg-blue-400 border-dashed" 
        style={{ 
          backgroundImage: 'linear-gradient(90deg, transparent 50%, #60a5fa 50%)',
          backgroundSize: '10px 100%'
        }} 
      />
    </div>
  );
};

export default ConnectionLine;
