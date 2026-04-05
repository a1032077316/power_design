import { Button } from '@/components/ui/button';
import { Trash2, Download } from 'lucide-react';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';

interface ToolbarProps {
  onSave: () => void;
  onClear: () => void;
  deviceCount: number;
  connectionCount: number;
}

export const Toolbar: React.FC<ToolbarProps> = ({
  onSave,
  onClear,
  deviceCount,
  connectionCount,
}) => {
  return (
    <div className="h-14 bg-white border-b border-slate-200 flex items-center justify-between px-4">
      {/* 左侧信息 */}
      <div className="flex items-center gap-4">
        <h1 className="text-lg font-semibold text-slate-800">
          电网厂站拓扑编辑器
        </h1>
        <div className="h-6 w-px bg-slate-200" />
        <div className="flex items-center gap-3 text-sm text-slate-500">
          <span className="flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-blue-500" />
            设备: {deviceCount}
          </span>
          <span className="flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-green-500" />
            连接: {connectionCount}
          </span>
        </div>
      </div>

      {/* 右侧操作按钮 */}
      <div className="flex items-center gap-2">
        {/* 清空按钮 */}
        <AlertDialog>
          <AlertDialogTrigger asChild>
            <Button
              variant="outline"
              size="sm"
              className="text-slate-600"
              disabled={deviceCount === 0}
            >
              <Trash2 className="w-4 h-4 mr-1.5" />
              清空
            </Button>
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>确认清空画布？</AlertDialogTitle>
              <AlertDialogDescription>
                此操作将删除所有设备和连接，无法撤销。
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>取消</AlertDialogCancel>
              <AlertDialogAction onClick={onClear} className="bg-red-500 hover:bg-red-600">
                确认清空
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>

        {/* 保存按钮 */}
        <Button
          variant="default"
          size="sm"
          className="bg-blue-600 hover:bg-blue-700"
          onClick={onSave}
          disabled={deviceCount === 0}
        >
          <Download className="w-4 h-4 mr-1.5" />
          导出CSV
        </Button>
      </div>
    </div>
  );
};

export default Toolbar;
