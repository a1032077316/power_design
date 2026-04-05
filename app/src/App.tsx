import { useState, useCallback } from 'react';
import type { Device, Connection } from '@/types';
import { ToolboxPanel } from '@/components/ToolboxPanel';
import { Canvas } from '@/components/Canvas';
import { PropertyPanel } from '@/components/PropertyPanel';
import { Toolbar } from '@/components/Toolbar';
import { getDevicePropertyFields } from '@/data/deviceTemplates';
import { Toaster, toast } from 'sonner';
import JSZip from 'jszip';
import { saveAs } from 'file-saver';

function App() {
  // 状态管理
  const [devices, setDevices] = useState<Device[]>([]);
  const [connections, setConnections] = useState<Connection[]>([]);
  const [selectedDeviceId, setSelectedDeviceId] = useState<string | null>(null);
  const [selectedConnectionId, setSelectedConnectionId] = useState<string | null>(null);

  // 处理设备更新
  const handleDeviceUpdate = useCallback((updatedDevice: Device) => {
    setDevices((prev) =>
      prev.map((device) => (device.id === updatedDevice.id ? updatedDevice : device))
    );
  }, []);

  // 处理设备删除
  const handleDeviceDelete = useCallback((deviceId: string) => {
    setDevices((prev) => prev.filter((device) => device.id !== deviceId));
    // 删除相关连接
    setConnections((prev) =>
      prev.filter(
        (conn) => conn.fromDeviceId !== deviceId && conn.toDeviceId !== deviceId
      )
    );
    // 更新其他设备的连接列表
    setDevices((prev) =>
      prev.map((device) => ({
        ...device,
        connections: device.connections.filter((id) => id !== deviceId),
      }))
    );
    if (selectedDeviceId === deviceId) {
      setSelectedDeviceId(null);
    }
    toast.success('设备已删除');
  }, [selectedDeviceId]);

  // 处理连接删除
  const handleConnectionDelete = useCallback((connectionId: string) => {
    const connection = connections.find((c) => c.id === connectionId);
    if (connection) {
      // 更新设备的连接列表
      setDevices((prev) =>
        prev.map((device) => {
          if (device.id === connection.fromDeviceId) {
            return {
              ...device,
              connections: device.connections.filter((id) => id !== connection.toDeviceId),
            };
          }
          if (device.id === connection.toDeviceId) {
            return {
              ...device,
              connections: device.connections.filter((id) => id !== connection.fromDeviceId),
            };
          }
          return device;
        })
      );
    }
    setConnections((prev) => prev.filter((conn) => conn.id !== connectionId));
    if (selectedConnectionId === connectionId) {
      setSelectedConnectionId(null);
    }
    toast.success('连接已删除');
  }, [connections, selectedConnectionId]);

  // 处理清空
  const handleClear = useCallback(() => {
    setDevices([]);
    setConnections([]);
    setSelectedDeviceId(null);
    setSelectedConnectionId(null);
    toast.success('画布已清空');
  }, []);

  // 生成单个CSV内容
  const generateCSVContent = (deviceList: Device[]): string => {
    if (deviceList.length === 0) return '';

    const type = deviceList[0].type;
    const fields = getDevicePropertyFields(type);

    // 构建表头
    const headers = ['id', 'cn', ...fields];

    // 构建行数据
    const rows = deviceList.map((device) => {
      const props = device.properties as unknown as Record<string, string>;
      return headers.map((header) => {
        if (header === 'id') return device.id;
        if (header === 'cn') return device.cn;
        return props[header] || '';
      });
    });

    // 转换为CSV格式
    const csvRows = [
      headers.join(','),
      ...rows.map((row) => row.join(',')),
    ];

    return csvRows.join('\n');
  };

  // 处理保存（生成多个CSV文件并打包）
  const handleSave = useCallback(async () => {
    if (devices.length === 0) {
      toast.error('没有设备可保存');
      return;
    }

    const zip = new JSZip();
    const stationName = ((devices[0].properties as unknown) as { station: string }).station || 'Station';

    // 按设备类型分组
    const deviceGroups: Record<string, Device[]> = {};
    devices.forEach((device) => {
      const type = device.type;
      if (!deviceGroups[type]) {
        deviceGroups[type] = [];
      }
      deviceGroups[type].push(device);
    });

    // 为每种设备类型生成CSV
    Object.entries(deviceGroups).forEach(([type, deviceList]) => {
      // 变压器高压侧和低压侧合并为一个文件
      let fileName: string;
      if (type === 'transformer_hv' || type === 'transformer_lv') {
        fileName = 'transformer.csv';
      } else {
        fileName = `${type}.csv`;
      }

      // 如果文件已存在，追加内容
      const existingContent = zip.file(fileName);
      const csvContent = generateCSVContent(deviceList);

      if (existingContent) {
        // 已有内容，追加行（跳过表头）
        const currentContent = zip.file(fileName)?.async('string');
        currentContent?.then((content) => {
          const lines = csvContent.split('\n');
          const dataLines = lines.slice(1); // 跳过表头
          const newContent = content + '\n' + dataLines.join('\n');
          zip.file(fileName, newContent);
        });
      } else {
        zip.file(fileName, csvContent);
      }
    });

    // 生成连接信息CSV
    if (connections.length > 0) {
      const connectionRows = connections.map((conn) => {
        const fromDevice = devices.find((d) => d.id === conn.fromDeviceId);
        const toDevice = devices.find((d) => d.id === conn.toDeviceId);
        return [
          conn.id,
          fromDevice?.cn || '',
          toDevice?.cn || '',
          fromDevice?.properties.name || '',
          toDevice?.properties.name || '',
        ].join(',');
      });
      const connectionCSV = [
        'id,from_cn,to_cn,from_name,to_name',
        ...connectionRows,
      ].join('\n');
      zip.file('connections.csv', connectionCSV);
    }

    // 生成并下载ZIP文件
    try {
      const content = await zip.generateAsync({ type: 'blob' });
      saveAs(content, `${stationName}_topology_${new Date().toISOString().slice(0, 10)}.zip`);
      toast.success(`已导出 ${Object.keys(deviceGroups).length} 类设备数据`);
    } catch (error) {
      console.error('导出失败:', error);
      toast.error('导出失败');
    }
  }, [devices, connections]);

  // 获取选中的设备和连接
  const selectedDevice = devices.find((d) => d.id === selectedDeviceId) || null;
  const selectedConnection =
    connections.find((c) => c.id === selectedConnectionId) || null;

  return (
    <div className="h-screen w-screen flex flex-col bg-white overflow-hidden">
      <Toaster position="top-center" richColors />
      
      {/* 顶部工具栏 */}
      <Toolbar
        onSave={handleSave}
        onClear={handleClear}
        deviceCount={devices.length}
        connectionCount={connections.length}
      />

      {/* 主内容区 */}
      <div className="flex-1 flex overflow-hidden">
        {/* 左侧图元面板 */}
        <ToolboxPanel onDragStart={() => {}} />

        {/* 中间画布 */}
        <Canvas
          devices={devices}
          connections={connections}
          selectedDeviceId={selectedDeviceId}
          selectedConnectionId={selectedConnectionId}
          onDevicesChange={setDevices}
          onConnectionsChange={setConnections}
          onSelectDevice={setSelectedDeviceId}
          onSelectConnection={setSelectedConnectionId}
        />

        {/* 右侧属性面板 */}
        <PropertyPanel
          selectedDevice={selectedDevice}
          selectedConnection={selectedConnection}
          devices={devices}
          onDeviceUpdate={handleDeviceUpdate}
          onDeviceDelete={handleDeviceDelete}
          onConnectionDelete={handleConnectionDelete}
        />
      </div>
    </div>
  );
}

export default App;
