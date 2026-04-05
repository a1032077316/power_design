import { useRef, useState, useCallback } from 'react';
import type { Device, Connection } from '@/types';
import { DeviceNode } from './DeviceNode';
import { ConnectionLine, TempConnectionLine } from './ConnectionLine';
import { generateCN, validateConnection, connectionExists, getDeviceTemplate } from '@/data/deviceTemplates';
import { v4 as uuidv4 } from 'uuid';
import { toast } from 'sonner';

interface CanvasProps {
  devices: Device[];
  connections: Connection[];
  selectedDeviceId: string | null;
  selectedConnectionId: string | null;
  onDevicesChange: (devices: Device[]) => void;
  onConnectionsChange: (connections: Connection[]) => void;
  onSelectDevice: (deviceId: string | null) => void;
  onSelectConnection: (connectionId: string | null) => void;
}

export const Canvas: React.FC<CanvasProps> = ({
  devices,
  connections,
  selectedDeviceId,
  selectedConnectionId,
  onDevicesChange,
  onConnectionsChange,
  onSelectDevice,
  onSelectConnection,
}) => {
  const canvasRef = useRef<HTMLDivElement>(null);
  const [isDraggingOver, setIsDraggingOver] = useState(false);
  
  // 连线拖拽状态
  const [connectingState, setConnectingState] = useState<{
    isConnecting: boolean;
    fromDeviceId: string | null;
    startX: number;
    startY: number;
    currentX: number;
    currentY: number;
  }>({
    isConnecting: false,
    fromDeviceId: null,
    startX: 0,
    startY: 0,
    currentX: 0,
    currentY: 0,
  });

  // 处理拖入
  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'copy';
    setIsDraggingOver(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDraggingOver(false);
  }, []);

  // 处理放置
  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDraggingOver(false);

    try {
      const data = e.dataTransfer.getData('application/json');
      if (!data) return;

      const dragData = JSON.parse(data);
      const deviceType = dragData.type;
      
      // 根据类型查找模板
      const template = getDeviceTemplate(deviceType);
      if (!template) {
        toast.error('未知的设备类型');
        return;
      }

      const rect = canvasRef.current?.getBoundingClientRect();
      if (!rect) return;

      const x = e.clientX - rect.left - 55; // 居中放置
      const y = e.clientY - rect.top - 55;

      // 获取厂站名称（从第一个设备获取，或默认）
      const stationName = devices.length > 0 
        ? ((devices[0].properties as unknown) as { station: string }).station 
        : 'Station_01';

      const cn = generateCN();

      const newDevice: Device = {
        id: uuidv4(),
        type: template.type,
        x: Math.max(0, x),
        y: Math.max(0, y),
        properties: template.createDefaultProperties(stationName, cn),
        cn,
        connections: [],
      };

      onDevicesChange([...devices, newDevice]);
      onSelectDevice(newDevice.id);
      toast.success(`已添加 ${template.name}`);
    } catch (error) {
      console.error('Failed to parse drop data:', error);
      toast.error('添加设备失败');
    }
  }, [devices, onDevicesChange, onSelectDevice]);

  // 处理画布点击（取消选择）
  const handleCanvasClick = useCallback((e: React.MouseEvent) => {
    if (e.target === canvasRef.current) {
      onSelectDevice(null);
      onSelectConnection(null);
    }
  }, [onSelectDevice, onSelectConnection]);

  // 更新设备位置
  const handlePositionChange = useCallback((deviceId: string, x: number, y: number) => {
    const updatedDevices = devices.map((device) =>
      device.id === deviceId ? { ...device, x, y } : device
    );
    onDevicesChange(updatedDevices);
  }, [devices, onDevicesChange]);

  // 开始连线
  const handleConnectionStart = useCallback((deviceId: string, e: React.MouseEvent) => {
    const device = devices.find((d) => d.id === deviceId);
    if (!device || !canvasRef.current) return;

    const rect = canvasRef.current.getBoundingClientRect();
    const startX = device.x + 55;
    const startY = device.y + 55;

    setConnectingState({
      isConnecting: true,
      fromDeviceId: deviceId,
      startX,
      startY,
      currentX: e.clientX - rect.left,
      currentY: e.clientY - rect.top,
    });

    const handleMouseMove = (moveEvent: MouseEvent) => {
      setConnectingState((prev) => ({
        ...prev,
        currentX: moveEvent.clientX - rect.left,
        currentY: moveEvent.clientY - rect.top,
      }));
    };

    const handleMouseUp = () => {
      setConnectingState({
        isConnecting: false,
        fromDeviceId: null,
        startX: 0,
        startY: 0,
        currentX: 0,
        currentY: 0,
      });
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };

    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);
  }, [devices]);

  // 结束连线
  const handleConnectionEnd = useCallback((deviceId: string) => {
    if (!connectingState.isConnecting || !connectingState.fromDeviceId) return;
    
    const fromDevice = devices.find((d) => d.id === connectingState.fromDeviceId);
    const toDevice = devices.find((d) => d.id === deviceId);
    
    if (!fromDevice || !toDevice) return;

    // 验证连接规则
    const validation = validateConnection(fromDevice, toDevice);
    if (!validation.valid) {
      toast.error(validation.message || '连接不合法');
      return;
    }

    // 检查是否已存在连接
    if (connectionExists(connections, connectingState.fromDeviceId, deviceId)) {
      toast.error('这两个设备已经连接了');
      return;
    }

    const newConnection: Connection = {
      id: uuidv4(),
      fromDeviceId: connectingState.fromDeviceId,
      toDeviceId: deviceId,
    };

    // 更新连接列表
    onConnectionsChange([...connections, newConnection]);

    // 更新设备的连接列表
    const updatedDevices = devices.map((device) => {
      if (device.id === fromDevice.id) {
        return { ...device, connections: [...device.connections, toDevice.id] };
      }
      if (device.id === toDevice.id) {
        return { ...device, connections: [...device.connections, fromDevice.id] };
      }
      return device;
    });
    onDevicesChange(updatedDevices);

    toast.success('连接成功');
  }, [connectingState, connections, devices, onConnectionsChange, onDevicesChange]);

  return (
    <div
      ref={canvasRef}
      className={`relative flex-1 h-full overflow-hidden transition-colors duration-200 ${
        isDraggingOver ? 'bg-blue-50/50' : 'bg-slate-50'
      }`}
      style={{
        backgroundImage: `
          radial-gradient(circle, #cbd5e1 1px, transparent 1px)
        `,
        backgroundSize: '20px 20px',
      }}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      onClick={handleCanvasClick}
    >
      {/* 渲染连线 */}
      {connections.map((connection) => {
        const fromDevice = devices.find((d) => d.id === connection.fromDeviceId);
        const toDevice = devices.find((d) => d.id === connection.toDeviceId);
        if (!fromDevice || !toDevice) return null;

        return (
          <ConnectionLine
            key={connection.id}
            connection={connection}
            fromDevice={fromDevice}
            toDevice={toDevice}
            isSelected={selectedConnectionId === connection.id}
            onSelect={onSelectConnection}
          />
        );
      })}

      {/* 临时连线 */}
      {connectingState.isConnecting && (
        <TempConnectionLine
          startX={connectingState.startX}
          startY={connectingState.startY}
          endX={connectingState.currentX}
          endY={connectingState.currentY}
        />
      )}

      {/* 渲染设备节点 */}
      {devices.map((device) => (
        <DeviceNode
          key={device.id}
          device={device}
          isSelected={selectedDeviceId === device.id}
          onSelect={onSelectDevice}
          onPositionChange={handlePositionChange}
          onConnectionStart={handleConnectionStart}
          onConnectionEnd={handleConnectionEnd}
        />
      ))}

      {/* 空状态提示 */}
      {devices.length === 0 && (
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <div className="text-center text-slate-400">
            <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-slate-100 flex items-center justify-center">
              <svg
                className="w-8 h-8 text-slate-300"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 6v6m0 0v6m0-6h6m-6 0H6"
                />
              </svg>
            </div>
            <p className="text-sm font-medium">拖拽左侧设备到此处</p>
            <p className="text-xs mt-1">开始构建厂站拓扑图</p>
          </div>
        </div>
      )}
    </div>
  );
};

export default Canvas;
