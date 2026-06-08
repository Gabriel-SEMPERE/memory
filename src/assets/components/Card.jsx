import { Cpu, LockKeyhole, Signal, Database, Plug, Gamepad2, BatteryCharging, Terminal } from 'lucide-react';

export default function Card({ card, handleChoice, flipped, disabled }) {
    const iconMap = {
        cpu: Cpu,
        LockKeyhole: LockKeyhole,
        signal: Signal,
        database: Database,
        plug: Plug,
        gamepad: Gamepad2,
        battery: BatteryCharging,
        terminal: Terminal,
    };

    const IconComponent = iconMap[card.icon]; // permet d'affiché les icon après

    const handleClick = () => {
        if (!disabled && !flipped) {
            handleChoice(card);
        }
    };

    return (
        <div className="relative w-16 h-16 sm:w-20 sm:h-20 cursor-pointer group">
            <div
                className={`w-full h-full duration-500 transition-all [transform-style:preserve-3d] ${flipped ? '[transform:rotateY(180deg)]' : ''}`}
                onClick={handleClick}
            >
                <div className="absolute w-full h-full [backface-visibility:hidden] bg-[#1a1a1f] border border-[#e2a4ff] rounded-lg flex items-center justify-center [transform:rotateY(180deg)] shadow-[0_0_10px_rgba(226,164,255,0.3)]">
                    {IconComponent && <IconComponent className="text-cyan-400 h-8 w-8 sm:h-10 sm:w-10 stroke-[1.5]" />}
                </div>

                <div className="absolute w-full h-full [backface-visibility:hidden] bg-[#141417] border border-[#222227] rounded-lg group-hover:border-[#33333a]"></div>
            </div>
        </div>
    );
}