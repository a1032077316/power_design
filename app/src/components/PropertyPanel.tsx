import type { Device, Connection } from '@/types';
import { isSinglePortDevice, DeviceTypeNames } from '@/types';
import { getDevicePropertyFields, getPropertyLabel } from '@/data/deviceTemplates';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Trash2, Unlink } from 'lucide-react';

interface PropertyPanelProps {
  selectedDevice: Device | null;
  selectedConnection: Connection | null;
  devices: Device[];
  onDeviceUpdate: (device: Device) => void;
  onDeviceDelete: (deviceId: string) => void;
  onConnectionDelete: (connectionId: string) => void;
}

export const PropertyPanel: React.FC<PropertyPanelProps> = ({
  selectedDevice,
  selectedConnection,
  devices,
  onDeviceUpdate,
  onDeviceDelete,
  onConnectionDelete,
}) => {
  const handlePropertyChange = (key: string, value: string) => {
    if (selectedDevice) {
      onDeviceUpdate({
        ...selectedDevice,
        properties: {
          ...selectedDevice.properties,
          [key]: value,
        },
      });
    }
  };

  // 渲染属性输入框
  const renderPropertyInput = (field: string, value: string) => {
    const label = getPropertyLabel(field);
    
    // 状态字段使用下拉框
    if (field === 'status') {
      return (
        <div key={field}>
          <Label className="text-xs text-slate-500">{label}</Label>
          <Select
            value={value || 'closed'}
            onValueChange={(v) => handlePropertyChange(field, v)}
          >
            <SelectTrigger className="mt-1 h-9">
              <SelectValue placeholder="选择状态" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="closed">闭合</SelectItem>
              <SelectItem value="open">断开</SelectItem>
            </SelectContent>
          </Select>
        </div>
      );
    }

    // node_i 和 node_j 是只读的
    if (field === 'node_i' || field === 'node_j') {
      return (
        <div key={field}>
          <Label className="text-xs text-slate-500">{label}</Label>
          <Input
            value={value || ''}
            readOnly
            className="mt-1 h-9 bg-slate-50 text-slate-500"
          />
        </div>
      );
    }

    return (
      <div key={field}>
        <Label className="text-xs text-slate-500">{label}</Label>
        <Input
          value={value || ''}
          onChange={(e) => handlePropertyChange(field, e.target.value)}
          className="mt-1 h-9"
          placeholder={`输入${label}`}
        />
      </div>
    );
  };

  // 渲染设备属性面板
  if (selectedDevice) {
    const isSinglePort = isSinglePortDevice(selectedDevice.type);
    const propertyFields = getDevicePropertyFields(selectedDevice.type);
    const connectionCount = selectedDevice.connections.length;
    const maxConnections = isSinglePort ? 1 : 2;

    return (
      <Card className="h-full w-80 flex flex-col border-l-0 rounded-none">
        <CardHeader className="pb-3">
          <CardTitle className="text-lg font-semibold text-slate-800">
            设备属性
          </CardTitle>
        </CardHeader>
        <CardContent className="flex-1 p-0">
          <ScrollArea className="h-[calc(100vh-200px)]">
            <div className="px-4 pb-4 space-y-4">
              {/* 设备类型信息 */}
              <div className="p-3 bg-slate-50 rounded-lg">
                <p className="text-xs text-slate-500 mb-1">设备类型</p>
                <p className="text-sm font-medium text-slate-700">
                  {DeviceTypeNames[selectedDevice.type]}
                </p>
              </div>

              {/* 连接状态 */}
              <div className={cn(
                'p-3 rounded-lg border',
                connectionCount >= maxConnections 
                  ? 'bg-green-50 border-green-200' 
                  : 'bg-amber-50 border-amber-200'
              )}>
                <p className={cn(
                  'text-xs mb-1',
                  connectionCount >= maxConnections ? 'text-green-600' : 'text-amber-600'
                )}>连接状态</p>
                <p className={cn(
                  'text-sm font-medium',
                  connectionCount >= maxConnections ? 'text-green-700' : 'text-amber-700'
                )}>
                  {connectionCount} / {maxConnections} ({isSinglePort ? '单端' : '双端'})
                </p>
              </div>

              {/* CN编号 */}
              <div className="p-3 bg-blue-50 rounded-lg border border-blue-100">
                <p className="text-xs text-blue-600 mb-1">设备编号 (CN)</p>
                <p className="text-sm font-mono font-semibold text-blue-700">
                  {selectedDevice.cn}
                </p>
              </div>

              {/* 属性表单 */}
              <div className="space-y-3">
                <p className="text-xs font-medium text-slate-400 uppercase tracking-wider pt-2">
                  属性参数
                </p>
                {propertyFields.map((field) =>
                  renderPropertyInput(
                    field,
                    ((selectedDevice.properties as unknown) as Record<string, string>)[field] || ''
                  )
                )}
              </div>

              {/* 删除按钮 */}
              <Button
                variant="destructive"
                size="sm"
                className="w-full mt-4"
                onClick={() => onDeviceDelete(selectedDevice.id)}
              >
                <Trash2 className="w-4 h-4 mr-2" />
                删除设备
              </Button>
            </div>
          </ScrollArea>
        </CardContent>
      </Card>
    );
  }

  // 渲染连接属性面板
  if (selectedConnection) {
    const fromDevice = devices.find((d) => d.id === selectedConnection.fromDeviceId);
    const toDevice = devices.find((d) => d.id === selectedConnection.toDeviceId);

    return (
      <Card className="h-full w-80 flex flex-col border-l-0 rounded-none">
        <CardHeader className="pb-3">
          <CardTitle className="text-lg font-semibold text-slate-800">
            连接信息
          </CardTitle>
        </CardHeader>
        <CardContent className="flex-1 p-0">
          <ScrollArea className="h-[calc(100vh-200px)]">
            <div className="px-4 pb-4 space-y-4">
              {/* 连接信息 */}
              <div className="space-y-3">
                <div className="p-3 bg-slate-50 rounded-lg">
                  <p className="text-xs text-slate-500 mb-1">源设备</p>
                  <p className="text-sm font-medium text-slate-700">
                    {fromDevice?.properties.name || '未知'}
                  </p>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {fromDevice ? DeviceTypeNames[fromDevice.type] : '-'}
                  </p>
                  <p className="text-xs text-slate-400 mt-0.5 font-mono">
                    CN: {fromDevice?.cn || '-'}
                  </p>
                </div>

                <div className="flex justify-center">
                  <div className="w-0.5 h-6 bg-slate-300" />
                </div>

                <div className="p-3 bg-slate-50 rounded-lg">
                  <p className="text-xs text-slate-500 mb-1">目标设备</p>
                  <p className="text-sm font-medium text-slate-700">
                    {toDevice?.properties.name || '未知'}
                  </p>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {toDevice ? DeviceTypeNames[toDevice.type] : '-'}
                  </p>
                  <p className="text-xs text-slate-400 mt-0.5 font-mono">
                    CN: {toDevice?.cn || '-'}
                  </p>
                </div>
              </div>

              {/* 删除按钮 */}
              <Button
                variant="destructive"
                size="sm"
                className="w-full mt-4"
                onClick={() => onConnectionDelete(selectedConnection.id)}
              >
                <Unlink className="w-4 h-4 mr-2" />
                删除连接
              </Button>
            </div>
          </ScrollArea>
        </CardContent>
      </Card>
    );
  }

  // 默认状态
  return (
    <Card className="h-full w-80 flex flex-col border-l-0 rounded-none">
      <CardHeader className="pb-3">
        <CardTitle className="text-lg font-semibold text-slate-800">
          属性面板
        </CardTitle>
      </CardHeader>
      <CardContent className="flex-1 flex items-center justify-center">
        <div className="text-center text-slate-400">
          <p className="text-sm">选择一个设备或连接</p>
          <p className="text-xs mt-1">查看和编辑属性</p>
        </div>
      </CardContent>
    </Card>
  );
};

// 需要导入 cn 函数
import { cn } from '@/lib/utils';

export default PropertyPanel;
