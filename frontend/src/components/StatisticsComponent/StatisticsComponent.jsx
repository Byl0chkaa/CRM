import React from 'react';
import './StatisticsComponent.css'

const ITEMS = [
    ['Total', 'total'],
    ['Agreed', 'agreed'],
    ['In work', 'in_work'],
    ['Disagreed', 'disagreed'],
    ['Dubbing', 'dubbing'],
    ['New', 'new'],
];

const StatisticsComponent = ({stats}) => {
    return (
        <div className="statistics">
            {ITEMS.map(([label, key]) => (
                <span key={key}>{label}: {stats[key] ?? 0}</span>
            ))}
        </div>
    );
};

export default StatisticsComponent;