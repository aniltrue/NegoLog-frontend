import Icon from "./Icon";
import HelpTip from "./HelpTip";


const PageHeader = ({icon, title, subtitle = null, help = null, children = null}) => {
    return (
        <header className="page-header d-flex flex-wrap align-items-center gap-3 mb-3">
            {icon && <div className="page-header-icon"><Icon name={icon}/></div>}
            <div className="flex-grow-1">
                <h1 className="h4 mb-0 d-flex align-items-center gap-1">
                    {title}
                    <HelpTip help={help} label={title}/>
                </h1>
                {subtitle && <div className="text-body-secondary small">{subtitle}</div>}
            </div>
            {children && <div className="d-flex flex-wrap gap-2">{children}</div>}
        </header>
    );
};

export default PageHeader;
