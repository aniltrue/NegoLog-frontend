import {Container, Nav, Navbar, NavDropdown} from "react-bootstrap";
import Icon from "../Icon";
import ThemeToggle from "./ThemeToggle";
import {DOCUMENTATION_URL, PAGES, WIZARD_STEPS} from "../../pages";


const TOURNAMENT_PAGES = [...WIZARD_STEPS.map((step) => step.page), PAGES.TOURNAMENT_BUNDLE, PAGES.RUN_TOURNAMENTS,
    PAGES.MONITOR_TOURNAMENTS];

const DOMAIN_PAGES = [PAGES.DOMAIN_LIST, PAGES.GENERATE_DOMAINS, PAGES.GENERATE_BUNDLE, PAGES.CREATE_DOMAIN,
    PAGES.EDIT_DOMAIN, PAGES.VIEW_DOMAIN];


const NavBar = ({page, navigate}) => {
    const item = (target, icon, label) => (
        <NavDropdown.Item onClick={() => navigate(target)} active={page === target}>
            <Icon name={icon} className="me-2"/>{label}
        </NavDropdown.Item>
    );

    return (
        <Navbar expand="md" variant="dark" className="app-navbar" collapseOnSelect>
            <Container fluid="xxl">
                <Navbar.Brand href="#" onClick={(e) => { e.preventDefault(); navigate(PAGES.HOME); }}
                              className="d-flex align-items-center gap-2 fw-semibold">
                    <img src="/negolog-dark.svg" alt="" width="32" height="32"/>NegoLog
                </Navbar.Brand>
                <Navbar.Toggle aria-controls="app-navigation"/>
                <Navbar.Collapse id="app-navigation">
                    <Nav className="me-auto">
                        <Nav.Link onClick={() => navigate(PAGES.HOME)} active={page === PAGES.HOME}>
                            <Icon name="house" className="me-1"/>Home
                        </Nav.Link>
                        <NavDropdown title={<><Icon name="trophy" className="me-1"/>Tournament</>}
                                     active={TOURNAMENT_PAGES.includes(page)} id="nav-tournament">
                            {item(PAGES.AGENTS, "plus-circle", "Create")}
                            {item(PAGES.RUN_TOURNAMENTS, "play-circle", "Run")}
                            {item(PAGES.MONITOR_TOURNAMENTS, "activity", "Monitor")}
                        </NavDropdown>
                        <NavDropdown title={<><Icon name="grid-3x3-gap" className="me-1"/>Domains</>}
                                     active={DOMAIN_PAGES.includes(page)} id="nav-domains">
                            {item(PAGES.DOMAIN_LIST, "list-ul", "Show")}
                            {item(PAGES.GENERATE_DOMAINS, "magic", "Generate")}
                            {item(PAGES.GENERATE_BUNDLE, "boxes", "Generate bundle")}
                            {item(PAGES.CREATE_DOMAIN, "pencil-square", "Create manually")}
                        </NavDropdown>
                    </Nav>
                    <Nav className="align-items-md-center">
                        <Nav.Link href={DOCUMENTATION_URL} target="_blank" rel="noreferrer">
                            <Icon name="book" className="me-1"/>Documentation
                        </Nav.Link>
                        <ThemeToggle/>
                    </Nav>
                </Navbar.Collapse>
            </Container>
        </Navbar>
    );
};

export default NavBar;
