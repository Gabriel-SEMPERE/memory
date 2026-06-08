export default function Button({ onClick, children, variant = "primary" }) {
    const styles = { // setup style bouton
        primary: "bg-[#e2a4ff] text-black hover:opacity-90",
        secondary: "bg-[#222227] border border-[#33333a] text-white hover:bg-[#2a2a30]"
    };

    return (
        <button
            onClick={onClick}
            className={`flex-1 py-3 rounded-lg font-bold transition-all active:scale-95 ${styles[variant]}`}
        >
            {children}
        </button>
    );
}