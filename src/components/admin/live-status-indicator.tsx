'use client';

interface LiveStatusIndicatorProps {
    isConnected: boolean;
}

export function LiveStatusIndicator({ isConnected }: LiveStatusIndicatorProps) {
    return (
        <div className="flex items-center gap-2">
            <span className={'relative flex h-3 w-3'}>
                {isConnected && (
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                )}
                <span className={`relative inline-flex rounded-full h-3 w-3 ${isConnected ? 'bg-green-500' : 'bg-gray-400'}`}></span>
            </span>
            <span className="text-sm text-muted-foreground">
                {isConnected ? 'Live' : 'Disconnected'}
            </span>
        </div>
    );
}
