import Icon from "./Icon";


// A card that groups related content.
const Section = ({icon = null, title, children, className = "", bodyClassName = ""}) => {
    return (
        <section className={"card section-card mb-3 " + className}>
            <div className="card-header d-flex align-items-center gap-2">
                {icon && <Icon name={icon} className="text-primary"/>}
                <h2 className="h6 mb-0">{title}</h2>
            </div>
            <div className={"card-body " + bodyClassName}>
                {children}
            </div>
        </section>
    );
};

export default Section;
