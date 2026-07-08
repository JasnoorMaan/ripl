import { useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { GlassPanel } from './GlassPanel';
import './TransactionMap.css';

// Fix for default Leaflet icon assets in Bundlers
import markerIcon from 'leaflet/dist/images/marker-icon.png';
import markerIcon2x from 'leaflet/dist/images/marker-icon-2x.png';
import markerShadow from 'leaflet/dist/images/marker-shadow.png';

delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
    iconUrl: markerIcon,
    iconRetinaUrl: markerIcon2x,
    shadowUrl: markerShadow,
});

interface Transaction {
    id: number;
    amount: number;
    category: string;
    description?: string;
    created_at: string;
    app?: string;
    lat?: number;
    lng?: number;
}

interface TransactionMapProps {
    transactions: Transaction[];
}

export const TransactionMap = ({ transactions }: TransactionMapProps) => {
    const [isExpanded, setIsExpanded] = useState(false);

    // Filter to transactions that have valid lat/lng coords
    const validTxns = transactions.filter(
        t => t.lat !== undefined && t.lng !== undefined && t.lat !== null && t.lng !== null
    );

    if (validTxns.length === 0) {
        return (
            <GlassPanel className="transaction-map-card empty-map">
                <div className="empty-map__content">
                    <h3 className="sora-heading">no location data</h3>
                    <p>Transactions with geolocations will automatically populate this map.</p>
                </div>
            </GlassPanel>
        );
    }

    // Calculate center of all markers
    const centerLat = validTxns.reduce((acc, curr) => acc + (curr.lat || 0), 0) / validTxns.length;
    const centerLng = validTxns.reduce((acc, curr) => acc + (curr.lng || 0), 0) / validTxns.length;
    const center: [number, number] = [centerLat, centerLng];

    const renderMapElement = (zoomVal: number) => (
        <MapContainer
            key={isExpanded ? 'expanded' : 'collapsed'}
            center={center}
            zoom={zoomVal}
            className="leaflet-map-element"
            scrollWheelZoom={isExpanded}
        >
            <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
                url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
            />
            {validTxns.map(tx => (
                <Marker key={tx.id} position={[tx.lat!, tx.lng!]}>
                    <Popup className="custom-map-popup">
                        <div className="popup-content">
                            <span className="popup-category sora-heading">{tx.category}</span>
                            <h4 className="popup-amount sora-heading">
                                ₹{tx.amount.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                            </h4>
                            {tx.description && <p className="popup-place">{tx.description}</p>}
                        </div>
                    </Popup>
                </Marker>
            ))}
        </MapContainer>
    );

    return (
        <>
            {/* Standard Dashboard Tile */}
            <GlassPanel className="transaction-map-card">
                <div className="map-card-header">
                    <h3 className="dashboard-card__title sora-heading">transaction map</h3>
                    <button className="expand-map-btn sora-heading" onClick={() => setIsExpanded(true)}>
                        expand map ↗
                    </button>
                </div>
                <div className="map-tile-container">
                    {renderMapElement(11)}
                </div>
            </GlassPanel>

            {/* Expanded Modal Overlay */}
            {isExpanded && (
                <div className="map-modal-overlay">
                    <div className="map-modal-content">
                        <div className="map-modal-header">
                            <h2 className="dashboard-card__title sora-heading">transaction locations</h2>
                            <button className="close-map-btn sora-heading" onClick={() => setIsExpanded(false)}>
                                close map ✕
                            </button>
                        </div>
                        <div className="map-modal-body">
                            {renderMapElement(13)}
                        </div>
                    </div>
                </div>
            )}
        </>
    );
};
