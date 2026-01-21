import React from 'react';
import { Sparkles, Activity, ArrowRightCircle } from 'lucide-react';

interface TopSummaryProps {
  currentChapterTitle?: string;
}

const TopSummary: React.FC<TopSummaryProps> = ({ currentChapterTitle }) => {
  return (
    <div className="sticky top-0 z-10 bg-white border-b border-orange-200 shadow-sm">
      <div className="border-l-4 border-orange-500 p-4 bg-orange-50">
        <div className="flex justify-between items-start">
          <div className="flex-1">
            <h3 className="text-sm font-bold text-orange-800 flex items-center gap-2 mb-1">
              <Activity size={16} />
              当前进度分析 (AI实时)
            </h3>
            <p className="text-xs text-gray-700 leading-relaxed line-clamp-2">
              目前主角正处于筑基期瓶颈，刚刚获得的"九阳神功"残卷尚未完全领悟。上一章冲突点在于与王家的商业竞争升级。建议接下来的剧情重点描写突破过程中的心魔挑战。
            </p>
          </div>
          <div className="w-px h-10 bg-orange-200 mx-4"></div>
          <div className="flex-1">
             <h3 className="text-sm font-bold text-blue-800 flex items-center gap-2 mb-1">
              <Sparkles size={16} />
              后续生成关键词推荐
            </h3>
            <div className="flex flex-wrap gap-2">
                {['心魔入侵', '神秘老者', '拍卖会', '打脸', '宗门大比'].map(tag => (
                    <span key={tag} className="px-2 py-0.5 bg-white border border-blue-200 text-blue-600 text-xs rounded-full cursor-pointer hover:bg-blue-50 transition-colors">
                        {tag}
                    </span>
                ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TopSummary;