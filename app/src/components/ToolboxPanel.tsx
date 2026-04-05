import type { DeviceTemplate } from '@/data/deviceTemplates';
import { deviceTemplates } from '@/data/deviceTemplates';
import { DeviceIcon } from './DeviceIcon';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';

interface ToolboxPanelProps {
  onDragStart: (template: DeviceTemplate) => void;
}

export const ToolboxPanel: React.FC<ToolboxPanelProps> = ({ onDragStart }) => {
  const handleDragStart = (e: React.DragEvent, template: DeviceTemplate) => {
    // 只传递设备类型，不传递整个模板对象（因为包含函数无法序列化）
    e.dataTransfer.setData('application/json', JSON.stringify({ type: template.type }));
    e.dataTransfer.effectAllowed = 'copy';
    onDragStart(template);
  };

  return (
    <Card className="h-full w-64 flex flex-col border-r-0 rounded-none">
      <CardHeader className="pb-3">
        <CardTitle className="text-lg font-semibold text-slate-800">
          厂站设备
        </CardTitle>
      </CardHeader>
      <CardContent className="flex-1 p-0">
        <ScrollArea className="h-[calc(100vh-120px)]">
          <div className="px-4 pb-4 space-y-2">
            {deviceTemplates.map((template) => (
              <div
                key={template.type}
                draggable
                onDragStart={(e) => handleDragStart(e, template)}
                className="flex items-center gap-3 p-3 rounded-lg border border-slate-200 bg-white cursor-move hover:bg-slate-50 hover:border-slate-300 transition-all duration-200 group"
              >
                <div 
                  className="w-10 h-10 rounded-lg flex items-center justify-center bg-slate-100 group-hover:bg-white transition-colors"
                  style={{ backgroundColor: `${template.color}15` }}
                >
                  <DeviceIcon 
                    type={template.type} 
                    size={20} 
                    color={template.color} 
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <span className="text-sm font-medium text-slate-700 block truncate">
                    {template.name}
                  </span>
                  <span className="text-[10px] text-slate-400">
                    {template.isSinglePort ? '单端' : '双端'}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </ScrollArea>
      </CardContent>
    </Card>
  );
};

export default ToolboxPanel;
