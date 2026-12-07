// Bottom bar of a page for its navigation and main actions; it stays visible while the page scrolls.
const ActionBar = ({children}) => {
    return (
        <div className="action-bar">
            <div className="d-flex flex-wrap justify-content-between align-items-center gap-2">
                {children}
            </div>
        </div>
    );
};

export default ActionBar;
