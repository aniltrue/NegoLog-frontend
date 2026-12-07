import {useState} from "react";
import {DragDropContext, Draggable, Droppable} from "@hello-pangea/dnd";
import Icon from "./Icon";
import HelpTip, {Hint} from "./HelpTip";
import {Empty, Loading} from "./StatusMessage";
import {compareValues, toggleItem} from "../utils/lists";


const POOL = "pool";
const SELECTED = "selected";


/*
    Two lists to choose items from a pool. Items move by drag & drop, double click or the arrow buttons (which move the
    clicked items, or all listed items when none is clicked). The pool is sorted by name; the order of the selected
    items is kept and can be changed by drag & drop.

    onChange(selected, pool, action) receives the new lists, where action is "select", "remove" or "reorder".
*/
const TransferList = ({pool, selected, onChange, getLabel = (id) => id, getDetails = () => null, getHelp = () => null,
                          poolTitle, selectedTitle, poolEmpty, selectedEmpty, loading = false, disabled = false,
                          selectedAlert = null}) => {
    const [poolClicked, setPoolClicked] = useState([]);
    const [selectedClicked, setSelectedClicked] = useState([]);
    const [query, setQuery] = useState("");

    const search = query.trim().toLowerCase();
    const visiblePool = pool.filter((id) => search === "" || String(getLabel(id)).toLowerCase().includes(search) ||
        String(id).toLowerCase().includes(search)).sort((a, b) => compareValues(getLabel(a), getLabel(b)));

    const change = (newSelected, newPool, action) => {
        setPoolClicked([]);
        setSelectedClicked([]);

        onChange(newSelected, newPool, action);
    };

    const select = (ids) => change([...selected, ...ids], pool.filter((id) => !ids.includes(id)), "select");

    const remove = (ids) => change(selected.filter((id) => !ids.includes(id)), [...pool, ...ids], "remove");

    const onDragEnd = ({source, destination, draggableId}) => {
        if (!destination || disabled) {
            return;
        }

        const id = [...pool, ...selected].find((item) => String(item) === draggableId);

        if (destination.droppableId === SELECTED) {
            const items = selected.filter((item) => item !== id);

            items.splice(destination.index, 0, id);

            change(items, pool.filter((item) => item !== id), source.droppableId === SELECTED ? "reorder" : "select");
        } else if (source.droppableId === SELECTED) {
            remove([id]);
        }
    };

    const renderItem = (id, index, isSelectedList) => {
        const clicked = isSelectedList ? selectedClicked : poolClicked;
        const setClicked = isSelectedList ? setSelectedClicked : setPoolClicked;
        const details = getDetails(id);

        return (
            <Draggable key={String(id)} draggableId={String(id)} index={index} isDragDisabled={disabled}>
                {(provided, snapshot) => (
                    <div ref={provided.innerRef} {...provided.draggableProps} {...provided.dragHandleProps}
                         className={"transfer-item" + (clicked.includes(id) ? " active" : "") +
                             (snapshot.isDragging ? " dragging" : "")}
                         onClick={() => !disabled && setClicked(toggleItem(clicked, id))}
                         onDoubleClick={() => !disabled && (isSelectedList ? remove([id]) : select([id]))}>
                        {isSelectedList && <span className="transfer-index">{index + 1}</span>}
                        <div className="flex-grow-1 min-w-0">
                            <div className="text-truncate">{getLabel(id)}</div>
                            {details && <small className="text-body-secondary d-block text-truncate">{details}</small>}
                        </div>
                        <HelpTip help={getHelp(id)} label={String(getLabel(id))} placement="left"/>
                    </div>
                )}
            </Draggable>
        );
    };

    const addIds = poolClicked.length > 0 ? poolClicked : visiblePool;
    const removeIds = selectedClicked.length > 0 ? selectedClicked : selected;

    return (
        <DragDropContext onDragEnd={onDragEnd}>
            <div className="row g-3 transfer-list">
                <div className="col-md">
                    <div className="card h-100">
                        <div className="card-header d-flex flex-wrap align-items-center gap-2">
                            <span className="fw-semibold">{poolTitle}</span>
                            <span className="badge rounded-pill text-bg-secondary">{pool.length}</span>
                            <div className="input-group input-group-sm ms-auto transfer-search">
                                <span className="input-group-text"><Icon name="search"/></span>
                                <input type="search" className="form-control" placeholder="Filter" aria-label="Filter"
                                       value={query} onChange={(e) => setQuery(e.target.value)}/>
                            </div>
                        </div>
                        <Droppable droppableId={POOL}>
                            {(provided) => (
                                <div className="transfer-body" ref={provided.innerRef} {...provided.droppableProps}>
                                    {loading && <Loading/>}
                                    {!loading && visiblePool.length === 0 &&
                                        <Empty text={search !== "" ? "Nothing matches the filter." : poolEmpty}/>}
                                    {visiblePool.map((id, index) => renderItem(id, index, false))}
                                    {provided.placeholder}
                                </div>
                            )}
                        </Droppable>
                    </div>
                </div>
                <div className="col-md-auto d-flex flex-md-column justify-content-center align-items-center gap-2">
                    <Hint text={poolClicked.length > 0 ? "Add the clicked items" : "Add all listed items"}>
                        <button className="btn btn-outline-primary" onClick={() => select(addIds)}
                                disabled={disabled || addIds.length === 0}
                                aria-label={poolClicked.length > 0 ? "Add clicked" : "Add all"}>
                            <Icon name="chevron-double-right" className="d-none d-md-inline"/>
                            <Icon name="chevron-double-down" className="d-md-none"/>
                        </button>
                    </Hint>
                    <Hint text={selectedClicked.length > 0 ? "Remove the clicked items" : "Remove all items"}>
                        <button className="btn btn-outline-secondary" onClick={() => remove(removeIds)}
                                disabled={disabled || removeIds.length === 0}
                                aria-label={selectedClicked.length > 0 ? "Remove clicked" : "Remove all"}>
                            <Icon name="chevron-double-left" className="d-none d-md-inline"/>
                            <Icon name="chevron-double-up" className="d-md-none"/>
                        </button>
                    </Hint>
                </div>
                <div className="col-md">
                    <div className="card h-100 border-primary-subtle">
                        <div className="card-header d-flex align-items-center gap-2">
                            <span className="fw-semibold">{selectedTitle}</span>
                            <span className="badge rounded-pill text-bg-primary">{selected.length}</span>
                        </div>
                        <Droppable droppableId={SELECTED}>
                            {(provided) => (
                                <div className="transfer-body" ref={provided.innerRef} {...provided.droppableProps}>
                                    {selectedAlert}
                                    {loading && <Loading/>}
                                    {!loading && selected.length === 0 &&
                                        <Empty icon="arrow-left-right" text={selectedEmpty}/>}
                                    {selected.map((id, index) => renderItem(id, index, true))}
                                    {provided.placeholder}
                                </div>
                            )}
                        </Droppable>
                    </div>
                </div>
            </div>
        </DragDropContext>
    );
};

export default TransferList;
