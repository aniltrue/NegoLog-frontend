// Bootstrap Icons (https://icons.getbootstrap.com), e.g., <Icon name="play-fill"/>.
const Icon = ({name, className = ""}) => <i className={("bi bi-" + name + " " + className).trim()} aria-hidden="true"/>;

export default Icon;
