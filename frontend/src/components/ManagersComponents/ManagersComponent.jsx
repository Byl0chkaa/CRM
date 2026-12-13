import React from 'react';
import ManagerComponent from "./ManagerComponent";

const ManagersComponent = ({managers, onChanged}) => {
    return (
        <div>
            {managers.map(manager => (
                <ManagerComponent key={manager.id} manager={manager} onChanged={onChanged}/>
            ))}
        </div>
    );
};

export default ManagersComponent;