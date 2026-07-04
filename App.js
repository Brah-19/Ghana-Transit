import { StatusBar } from 'expo-status-bar';
import { Feather } from '@expo/vector-icons';
import { useMemo, useState } from 'react';
import {
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';

const CITIES = ['Accra', 'Kumasi', 'Tamale', 'Takoradi', 'Cape Coast', 'Sunyani'];
const SERVICE_TYPES = ['Standard', 'Executive', 'VIP'];

const ROUTES = {
  'Accra-Kumasi': {
    distance: '255 km',
    duration: '4h 35m',
    eta: '11:45 AM',
    traffic: 'Moderate',
    congestion: 68,
    hazard: 'Road works near Konongo',
    stops: ['Nsawam', 'Nkawkaw', 'Ejisu'],
    baseFare: 135,
    departures: ['6:30 AM', '7:45 AM', '9:15 AM'],
  },
  'Accra-Tamale': {
    distance: '611 km',
    duration: '9h 50m',
    eta: '5:20 PM',
    traffic: 'Light',
    congestion: 38,
    hazard: 'Night visibility caution after Techiman',
    stops: ['Nkawkaw', 'Kintampo', 'Buipe'],
    baseFare: 260,
    departures: ['5:00 AM', '8:30 AM', '8:45 PM'],
  },
  'Accra-Takoradi': {
    distance: '218 km',
    duration: '3h 55m',
    eta: '10:40 AM',
    traffic: 'Heavy',
    congestion: 82,
    hazard: 'Slow movement around Kasoa interchange',
    stops: ['Kasoa', 'Mankessim', 'Agona Nkwanta'],
    baseFare: 120,
    departures: ['6:15 AM', '8:00 AM', '11:20 AM'],
  },
  'Accra-Cape Coast': {
    distance: '144 km',
    duration: '2h 45m',
    eta: '9:35 AM',
    traffic: 'Moderate',
    congestion: 57,
    hazard: 'Police checkpoint before Winneba',
    stops: ['Kasoa', 'Winneba', 'Mankessim'],
    baseFare: 90,
    departures: ['6:00 AM', '7:00 AM', '10:30 AM'],
  },
  'Kumasi-Tamale': {
    distance: '375 km',
    duration: '6h 25m',
    eta: '1:10 PM',
    traffic: 'Light',
    congestion: 34,
    hazard: 'Speed control zone after Kintampo',
    stops: ['Techiman', 'Kintampo', 'Buipe'],
    baseFare: 170,
    departures: ['6:00 AM', '9:00 AM', '7:30 PM'],
  },
  'Kumasi-Sunyani': {
    distance: '119 km',
    duration: '2h 15m',
    eta: '9:05 AM',
    traffic: 'Light',
    congestion: 29,
    hazard: 'Sharp bends near Abesim',
    stops: ['Abuakwa', 'Bechem', 'Abesim'],
    baseFare: 75,
    departures: ['6:45 AM', '8:15 AM', '1:00 PM'],
  },
  'Kumasi-Takoradi': {
    distance: '258 km',
    duration: '5h 10m',
    eta: '12:15 PM',
    traffic: 'Moderate',
    congestion: 62,
    hazard: 'Pothole alerts around Tarkwa corridor',
    stops: ['Obuasi', 'Tarkwa', 'Agona Nkwanta'],
    baseFare: 150,
    departures: ['6:20 AM', '10:00 AM', '4:30 PM'],
  },
  'Tamale-Bolgatanga': {
    distance: '161 km',
    duration: '2h 35m',
    eta: '9:55 AM',
    traffic: 'Light',
    congestion: 25,
    hazard: 'Animal crossing reports near Savelugu',
    stops: ['Savelugu', 'Walewale', 'Tongo'],
    baseFare: 85,
    departures: ['7:20 AM', '11:00 AM', '3:30 PM'],
  },
};

const OPERATORS = [
  {
    id: 'stc',
    name: 'STC Intercity Coaches',
    shortName: 'STC',
    color: '#2563eb',
    terminal: 'Main bus terminal',
    rating: '4.6',
    reliability: '93%',
    seats: 18,
    services: { Standard: 1, Executive: 1.18, VIP: null },
    amenities: ['AC coach', 'Assigned seat', 'Cargo desk'],
    payment: ['MoMo', 'Card'],
  },
  {
    id: 'vvip',
    name: 'VVIP Jeoun Transport',
    shortName: 'VVIP',
    color: '#0f766e',
    terminal: 'VIP station',
    rating: '4.8',
    reliability: '96%',
    seats: 11,
    services: { Standard: 1.08, Executive: 1.28, VIP: 1.55 },
    amenities: ['Recliner seat', 'USB charging', 'Live GPS'],
    payment: ['MoMo', 'Wallet'],
  },
  {
    id: 'royal',
    name: 'Royal VVIP',
    shortName: 'Royal',
    color: '#7c3aed',
    terminal: 'Royal VIP lounge',
    rating: '4.7',
    reliability: '94%',
    seats: 8,
    services: { Standard: null, Executive: 1.32, VIP: 1.68 },
    amenities: ['Priority boarding', 'Snack service', 'Pickup desk'],
    payment: ['Card', 'Wallet'],
  },
  {
    id: 'oa',
    name: 'OA Travel and Tours',
    shortName: 'OA',
    color: '#ea580c',
    terminal: 'OA transport yard',
    rating: '4.4',
    reliability: '89%',
    seats: 22,
    services: { Standard: 0.96, Executive: 1.13, VIP: null },
    amenities: ['Express route', 'Seat alerts', 'Luggage tag'],
    payment: ['MoMo', 'Cash code'],
  },
];

const PICKUP_FEES = {
  Standard: 25,
  Executive: 35,
  VIP: 50,
};

const FEATURE_CARDS = [
  {
    title: 'Live route intelligence',
    body: 'Commuters compare departure times, route stops, traffic pressure, and estimated arrivals before buying.',
    icon: 'map',
    tint: '#2563eb',
  },
  {
    title: 'Cashless ticketing',
    body: 'Mobile Money, wallet, and card payments reduce queues and give passengers a digital boarding code.',
    icon: 'credit-card',
    tint: '#0f766e',
  },
  {
    title: 'Safety monitoring',
    body: 'GPS tracking, emergency alerts, and road hazard notices keep passengers and operators informed.',
    icon: 'shield',
    tint: '#dc2626',
  },
];

const FLEET_CARDS = [
  {
    bus: 'GT-2045',
    route: 'Accra - Kumasi',
    health: 91,
    driver: 'A. Mensah',
    status: 'Ready',
    fuel: '68%',
    nextService: '1,240 km',
    color: '#0f766e',
  },
  {
    bus: 'GT-1180',
    route: 'Kumasi - Tamale',
    health: 77,
    driver: 'E. Owusu',
    status: 'Inspect tyres',
    fuel: '44%',
    nextService: '380 km',
    color: '#f59e0b',
  },
  {
    bus: 'GT-3091',
    route: 'Accra - Takoradi',
    health: 86,
    driver: 'M. Adjei',
    status: 'On route',
    fuel: '52%',
    nextService: '920 km',
    color: '#2563eb',
  },
];

const CONTROL_CARDS = [
  {
    title: 'Traffic management',
    metric: '18 min saved',
    detail: 'Route engine suggests earlier departures and lower congestion corridors.',
    icon: 'activity',
  },
  {
    title: 'Driver behavior',
    metric: '94% score',
    detail: 'Speeding, harsh braking, and night fatigue signals are visible to operators.',
    icon: 'user-check',
  },
  {
    title: 'Maintenance planning',
    metric: '3 alerts',
    detail: 'Predictive checks prioritize tyres, brakes, oil, and AC servicing.',
    icon: 'tool',
  },
  {
    title: 'Revenue visibility',
    metric: 'GHS 42k',
    detail: 'Digital ticketing gives each transport company a route-by-route sales view.',
    icon: 'bar-chart-2',
  },
];

function routeKey(origin, destination) {
  return `${origin}-${destination}`;
}

function getRoute(origin, destination) {
  const direct = ROUTES[routeKey(origin, destination)];
  if (direct) {
    return direct;
  }

  const reverse = ROUTES[routeKey(destination, origin)];
  if (reverse) {
    return {
      ...reverse,
      stops: [...reverse.stops].reverse(),
    };
  }

  return {
    distance: '260 km',
    duration: '4h 40m',
    eta: '12:05 PM',
    traffic: 'Moderate',
    congestion: 55,
    hazard: 'No major alerts reported',
    stops: ['Main station', 'Rest stop', 'Destination terminal'],
    baseFare: 140,
    departures: ['7:00 AM', '10:00 AM', '3:30 PM'],
  };
}

function formatMoney(value) {
  return `GHS ${Math.round(value)}`;
}

function getOperatorFare(operator, route, serviceType, pickupMode) {
  const serviceRate = operator.services[serviceType];
  if (!serviceRate) {
    return null;
  }

  const pickupFee = pickupMode === 'Home pickup' ? PICKUP_FEES[serviceType] : 0;
  return route.baseFare * serviceRate + pickupFee;
}

function Chip({ label, selected, onPress, icon }) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [
        styles.chip,
        selected && styles.chipSelected,
        pressed && styles.pressed,
      ]}
    >
      {icon ? (
        <Feather
          color={selected ? '#ffffff' : '#4b5563'}
          name={icon}
          size={14}
          style={styles.chipIcon}
        />
      ) : null}
      <Text style={[styles.chipText, selected && styles.chipTextSelected]}>{label}</Text>
    </Pressable>
  );
}

function SectionHeader({ eyebrow, title, action }) {
  return (
    <View style={styles.sectionHeader}>
      <View>
        <Text style={styles.eyebrow}>{eyebrow}</Text>
        <Text style={styles.sectionTitle}>{title}</Text>
      </View>
      {action ? <Text style={styles.sectionAction}>{action}</Text> : null}
    </View>
  );
}

function MetricPill({ icon, label, value, tint = '#0f766e' }) {
  return (
    <View style={styles.metricPill}>
      <View style={[styles.metricIcon, { backgroundColor: `${tint}18` }]}>
        <Feather color={tint} name={icon} size={16} />
      </View>
      <View style={styles.metricTextWrap}>
        <Text style={styles.metricLabel}>{label}</Text>
        <Text style={styles.metricValue}>{value}</Text>
      </View>
    </View>
  );
}

function RouteMap({ route, origin, destination }) {
  return (
    <View style={styles.routeMap}>
      <View style={styles.mapGrid}>
        <View style={[styles.mapRoad, styles.mapRoadOne]} />
        <View style={[styles.mapRoad, styles.mapRoadTwo]} />
        <View style={[styles.mapRoad, styles.mapRoadThree]} />
      </View>
      <View style={styles.routeLine}>
        <View style={styles.routeDotOuter}>
          <View style={styles.routeDotInner} />
        </View>
        <View style={styles.routeLineDash} />
        <View style={styles.routeStop}>
          <Feather color="#f59e0b" name="coffee" size={13} />
        </View>
        <View style={styles.routeLineDash} />
        <View style={[styles.routeDotOuter, styles.routeDotEnd]}>
          <Feather color="#ffffff" name="flag" size={13} />
        </View>
      </View>
      <View style={styles.routeLabels}>
        <Text style={styles.routeCity}>{origin}</Text>
        <Text style={styles.routeDistance}>{route.distance}</Text>
        <Text style={styles.routeCity}>{destination}</Text>
      </View>
    </View>
  );
}

function BookingPanel({
  origin,
  setOrigin,
  destination,
  setDestination,
  serviceType,
  setServiceType,
  pickupMode,
  setPickupMode,
}) {
  const updateOrigin = (city) => {
    setOrigin(city);
    if (city === destination) {
      setDestination(CITIES.find((item) => item !== city) || destination);
    }
  };

  const updateDestination = (city) => {
    setDestination(city);
    if (city === origin) {
      setOrigin(CITIES.find((item) => item !== city) || origin);
    }
  };

  return (
    <View style={styles.panel}>
      <View style={styles.panelTitleRow}>
        <View>
          <Text style={styles.panelKicker}>Book trip</Text>
          <Text style={styles.panelTitle}>Find a bus and compare fares</Text>
        </View>
        <View style={styles.panelBadge}>
          <Feather color="#0f766e" name="zap" size={15} />
          <Text style={styles.panelBadgeText}>Live</Text>
        </View>
      </View>

      <View style={styles.formGroup}>
        <Text style={styles.formLabel}>From</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          <View style={styles.chipRow}>
            {CITIES.map((city) => (
              <Chip
                key={`origin-${city}`}
                icon="map-pin"
                label={city}
                onPress={() => updateOrigin(city)}
                selected={origin === city}
              />
            ))}
          </View>
        </ScrollView>
      </View>

      <View style={styles.formGroup}>
        <Text style={styles.formLabel}>To</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          <View style={styles.chipRow}>
            {CITIES.filter((city) => city !== origin).map((city) => (
              <Chip
                key={`destination-${city}`}
                icon="navigation"
                label={city}
                onPress={() => updateDestination(city)}
                selected={destination === city}
              />
            ))}
          </View>
        </ScrollView>
      </View>

      <View style={styles.formSplit}>
        <View style={styles.formColumn}>
          <Text style={styles.formLabel}>Service</Text>
          <View style={styles.segmented}>
            {SERVICE_TYPES.map((item) => (
              <Pressable
                accessibilityRole="button"
                key={item}
                onPress={() => setServiceType(item)}
                style={({ pressed }) => [
                  styles.segmentButton,
                  serviceType === item && styles.segmentButtonActive,
                  pressed && styles.pressed,
                ]}
              >
                <Text
                  style={[
                    styles.segmentText,
                    serviceType === item && styles.segmentTextActive,
                  ]}
                >
                  {item}
                </Text>
              </Pressable>
            ))}
          </View>
        </View>

        <View style={styles.formColumn}>
          <Text style={styles.formLabel}>Pickup</Text>
          <View style={styles.pickupSwitch}>
            {['Terminal walk-in', 'Home pickup'].map((item) => (
              <Pressable
                accessibilityRole="button"
                key={item}
                onPress={() => setPickupMode(item)}
                style={({ pressed }) => [
                  styles.pickupButton,
                  pickupMode === item && styles.pickupButtonActive,
                  pressed && styles.pressed,
                ]}
              >
                <Feather
                  color={pickupMode === item ? '#ffffff' : '#6b7280'}
                  name={item === 'Home pickup' ? 'home' : 'briefcase'}
                  size={15}
                />
                <Text
                  style={[
                    styles.pickupText,
                    pickupMode === item && styles.pickupTextActive,
                  ]}
                >
                  {item === 'Terminal walk-in' ? 'Walk-in' : 'Pickup'}
                </Text>
              </Pressable>
            ))}
          </View>
        </View>
      </View>
    </View>
  );
}

function OperatorCard({ operator, fare, route, serviceType, selected, onSelect }) {
  const departure = route.departures[OPERATORS.findIndex((item) => item.id === operator.id) % route.departures.length];

  return (
    <Pressable
      accessibilityRole="button"
      onPress={onSelect}
      style={({ pressed }) => [
        styles.operatorCard,
        selected && styles.operatorCardSelected,
        pressed && styles.pressed,
      ]}
    >
      <View style={styles.operatorTop}>
        <View style={[styles.operatorLogo, { backgroundColor: operator.color }]}>
          <Text style={styles.operatorLogoText}>{operator.shortName}</Text>
        </View>
        <View style={styles.operatorNameWrap}>
          <Text style={styles.operatorName}>{operator.name}</Text>
          <Text style={styles.operatorTerminal}>{operator.terminal}</Text>
        </View>
        {selected ? (
          <View style={styles.selectedIcon}>
            <Feather color="#ffffff" name="check" size={16} />
          </View>
        ) : null}
      </View>

      <View style={styles.operatorStats}>
        <MetricPill icon="clock" label="Departs" value={departure} tint={operator.color} />
        <MetricPill icon="users" label="Seats" value={`${operator.seats} left`} tint="#7c3aed" />
      </View>

      <View style={styles.amenityRow}>
        {operator.amenities.map((amenity) => (
          <View key={`${operator.id}-${amenity}`} style={styles.amenity}>
            <Feather color="#0f766e" name="check-circle" size={12} />
            <Text style={styles.amenityText}>{amenity}</Text>
          </View>
        ))}
      </View>

      <View style={styles.operatorBottom}>
        <View>
          <Text style={styles.priceLabel}>{serviceType} fare</Text>
          <Text style={styles.price}>{formatMoney(fare)}</Text>
        </View>
        <View style={styles.ratingBox}>
          <Feather color="#f59e0b" name="star" size={15} />
          <Text style={styles.ratingText}>{operator.rating}</Text>
          <Text style={styles.reliabilityText}>{operator.reliability} on-time</Text>
        </View>
      </View>
    </Pressable>
  );
}

function TripSummary({ origin, destination, route, serviceType, pickupMode, lowestFare }) {
  const pickupFee = pickupMode === 'Home pickup' ? PICKUP_FEES[serviceType] : 0;

  return (
    <View style={styles.summaryCard}>
      <View style={styles.summaryTop}>
        <View>
          <Text style={styles.summaryLabel}>Selected route</Text>
          <Text style={styles.summaryRoute}>{origin} to {destination}</Text>
        </View>
        <View style={styles.trafficBadge}>
          <View style={[styles.trafficDot, route.congestion > 75 && styles.trafficDotHot]} />
          <Text style={styles.trafficBadgeText}>{route.traffic}</Text>
        </View>
      </View>

      <RouteMap route={route} origin={origin} destination={destination} />

      <View style={styles.summaryMetrics}>
        <MetricPill icon="clock" label="Duration" value={route.duration} tint="#2563eb" />
        <MetricPill icon="target" label="ETA" value={route.eta} tint="#0f766e" />
        <MetricPill icon="tag" label="From" value={formatMoney(lowestFare)} tint="#ea580c" />
      </View>

      <View style={styles.alertBox}>
        <Feather color="#b45309" name="alert-triangle" size={18} />
        <View style={styles.alertTextWrap}>
          <Text style={styles.alertTitle}>Road alert</Text>
          <Text style={styles.alertText}>{route.hazard}</Text>
        </View>
      </View>

      <View style={styles.pickupFeeRow}>
        <Text style={styles.pickupFeeText}>
          {pickupMode === 'Home pickup'
            ? `Home pickup adds ${formatMoney(pickupFee)} to the ticket.`
            : 'Walk-in ticket uses the terminal boarding fare.'}
        </Text>
      </View>
    </View>
  );
}

function DigitalTicket({ operator, fare, origin, destination, serviceType, pickupMode, route }) {
  return (
    <View style={styles.ticketCard}>
      <View style={styles.ticketHeader}>
        <View>
          <Text style={styles.ticketKicker}>Digital ticket preview</Text>
          <Text style={styles.ticketTitle}>{operator.name}</Text>
        </View>
        <View style={styles.ticketCode}>
          <Text style={styles.ticketCodeText}>GT-2489</Text>
        </View>
      </View>

      <View style={styles.ticketRouteRow}>
        <Text style={styles.ticketCity}>{origin}</Text>
        <View style={styles.ticketLine}>
          <Feather color="#0f766e" name="arrow-right" size={18} />
        </View>
        <Text style={styles.ticketCity}>{destination}</Text>
      </View>

      <View style={styles.ticketMetaGrid}>
        <View style={styles.ticketMeta}>
          <Text style={styles.ticketMetaLabel}>Service</Text>
          <Text style={styles.ticketMetaValue}>{serviceType}</Text>
        </View>
        <View style={styles.ticketMeta}>
          <Text style={styles.ticketMetaLabel}>Pickup</Text>
          <Text style={styles.ticketMetaValue}>{pickupMode}</Text>
        </View>
        <View style={styles.ticketMeta}>
          <Text style={styles.ticketMetaLabel}>Arrival</Text>
          <Text style={styles.ticketMetaValue}>{route.eta}</Text>
        </View>
        <View style={styles.ticketMeta}>
          <Text style={styles.ticketMetaLabel}>Payment</Text>
          <Text style={styles.ticketMetaValue}>{operator.payment.join(' / ')}</Text>
        </View>
      </View>

      <View style={styles.ticketFooter}>
        <View>
          <Text style={styles.ticketMetaLabel}>Total</Text>
          <Text style={styles.ticketTotal}>{formatMoney(fare)}</Text>
        </View>
        <Pressable accessibilityRole="button" style={styles.payButton}>
          <Feather color="#ffffff" name="smartphone" size={18} />
          <Text style={styles.payButtonText}>Pay now</Text>
        </Pressable>
      </View>
    </View>
  );
}

function FeatureCard({ item }) {
  return (
    <View style={styles.featureCard}>
      <View style={[styles.featureIcon, { backgroundColor: `${item.tint}18` }]}>
        <Feather color={item.tint} name={item.icon} size={20} />
      </View>
      <Text style={styles.featureTitle}>{item.title}</Text>
      <Text style={styles.featureBody}>{item.body}</Text>
    </View>
  );
}

function FleetCard({ item }) {
  return (
    <View style={styles.fleetCard}>
      <View style={styles.fleetCardTop}>
        <View>
          <Text style={styles.fleetBus}>{item.bus}</Text>
          <Text style={styles.fleetRoute}>{item.route}</Text>
        </View>
        <View style={[styles.statusBadge, { backgroundColor: `${item.color}18` }]}>
          <Text style={[styles.statusBadgeText, { color: item.color }]}>{item.status}</Text>
        </View>
      </View>

      <View style={styles.healthRow}>
        <Text style={styles.healthLabel}>Vehicle health</Text>
        <Text style={styles.healthValue}>{item.health}%</Text>
      </View>
      <View style={styles.progressTrack}>
        <View style={[styles.progressFill, { width: `${item.health}%`, backgroundColor: item.color }]} />
      </View>

      <View style={styles.fleetMetaRow}>
        <MetricPill icon="user-check" label="Driver" value={item.driver} tint={item.color} />
        <MetricPill icon="droplet" label="Fuel" value={item.fuel} tint="#2563eb" />
      </View>
      <View style={styles.serviceRow}>
        <Feather color="#6b7280" name="tool" size={15} />
        <Text style={styles.serviceText}>Next service in {item.nextService}</Text>
      </View>
    </View>
  );
}

function ControlCard({ item }) {
  return (
    <View style={styles.controlCard}>
      <View style={styles.controlIcon}>
        <Feather color="#111827" name={item.icon} size={20} />
      </View>
      <Text style={styles.controlMetric}>{item.metric}</Text>
      <Text style={styles.controlTitle}>{item.title}</Text>
      <Text style={styles.controlDetail}>{item.detail}</Text>
    </View>
  );
}

function TripScreen({
  origin,
  setOrigin,
  destination,
  setDestination,
  serviceType,
  setServiceType,
  pickupMode,
  setPickupMode,
  selectedOperatorId,
  setSelectedOperatorId,
  isWide,
}) {
  const route = useMemo(() => getRoute(origin, destination), [origin, destination]);
  const pricedOperators = useMemo(
    () =>
      OPERATORS.map((operator) => ({
        operator,
        fare: getOperatorFare(operator, route, serviceType, pickupMode),
      })).filter((item) => item.fare !== null),
    [pickupMode, route, serviceType],
  );
  const selectedOperator = pricedOperators.find((item) => item.operator.id === selectedOperatorId)
    || pricedOperators[0];
  const lowestFare = Math.min(...pricedOperators.map((item) => item.fare));

  return (
    <View style={styles.screenGap}>
      <View style={[styles.hero, isWide && styles.heroWide]}>
        <View style={styles.heroCopy}>
          <View style={styles.heroBadge}>
            <Feather color="#0f766e" name="radio" size={15} />
            <Text style={styles.heroBadgeText}>Intercity transport platform</Text>
          </View>
          <Text style={styles.heroTitle}>Compare buses, book a seat, and track your trip.</Text>
          <Text style={styles.heroText}>
            Ghana Transit helps commuters see fares, schedules, routes, arrival estimates,
            road alerts, and pickup options before choosing STC, VVIP, Royal VVIP, or another operator.
          </Text>
          <View style={styles.heroMetrics}>
            <MetricPill icon="shield" label="Safety" value="GPS alerts" tint="#dc2626" />
            <MetricPill icon="credit-card" label="Payment" value="MoMo ready" tint="#0f766e" />
          </View>
        </View>
        <View style={styles.heroVisual}>
          <View style={styles.phoneFrame}>
            <View style={styles.phoneBar} />
            <View style={styles.phoneRouteLine}>
              <View style={[styles.phoneStop, { backgroundColor: '#2563eb' }]} />
              <View style={styles.phoneRouteDash} />
              <View style={[styles.phoneStop, { backgroundColor: '#f59e0b' }]} />
              <View style={styles.phoneRouteDash} />
              <View style={[styles.phoneStop, { backgroundColor: '#0f766e' }]} />
            </View>
            <View style={styles.phoneCardSmall} />
            <View style={[styles.phoneCardSmall, styles.phoneCardAlt]} />
          </View>
        </View>
      </View>

      <BookingPanel
        destination={destination}
        origin={origin}
        pickupMode={pickupMode}
        serviceType={serviceType}
        setDestination={setDestination}
        setOrigin={setOrigin}
        setPickupMode={setPickupMode}
        setServiceType={setServiceType}
      />

      <TripSummary
        destination={destination}
        lowestFare={lowestFare}
        origin={origin}
        pickupMode={pickupMode}
        route={route}
        serviceType={serviceType}
      />

      <SectionHeader
        action={`${pricedOperators.length} options`}
        eyebrow="Operators"
        title="Compare fare and service"
      />
      <View style={[styles.operatorGrid, isWide && styles.operatorGridWide]}>
        {pricedOperators.map(({ operator, fare }) => (
          <OperatorCard
            fare={fare}
            key={operator.id}
            onSelect={() => setSelectedOperatorId(operator.id)}
            operator={operator}
            route={route}
            selected={selectedOperator.operator.id === operator.id}
            serviceType={serviceType}
          />
        ))}
      </View>

      <DigitalTicket
        destination={destination}
        fare={selectedOperator.fare}
        operator={selectedOperator.operator}
        origin={origin}
        pickupMode={pickupMode}
        route={route}
        serviceType={serviceType}
      />

      <SectionHeader eyebrow="Product value" title="What the app solves" />
      <View style={[styles.featureGrid, isWide && styles.featureGridWide]}>
        {FEATURE_CARDS.map((item) => (
          <FeatureCard item={item} key={item.title} />
        ))}
      </View>
    </View>
  );
}

function FleetScreen({ isWide }) {
  return (
    <View style={styles.screenGap}>
      <View style={styles.fleetHero}>
        <View>
          <Text style={styles.eyebrowLight}>For transport companies</Text>
          <Text style={styles.fleetHeroTitle}>Fleet control for safer, cheaper operations.</Text>
          <Text style={styles.fleetHeroText}>
            Operators can monitor vehicles, predict maintenance, watch fuel use, and react to
            route conditions before passengers are affected.
          </Text>
        </View>
        <View style={styles.fleetHeroStats}>
          <MetricPill icon="truck" label="Active buses" value="42" tint="#0f766e" />
          <MetricPill icon="alert-triangle" label="Open alerts" value="3" tint="#f59e0b" />
        </View>
      </View>

      <SectionHeader eyebrow="Operations" title="Live fleet board" />
      <View style={[styles.fleetGrid, isWide && styles.fleetGridWide]}>
        {FLEET_CARDS.map((item) => (
          <FleetCard item={item} key={item.bus} />
        ))}
      </View>

      <SectionHeader eyebrow="Smart systems" title="Traffic, safety, payment, maintenance" />
      <View style={[styles.controlGrid, isWide && styles.controlGridWide]}>
        {CONTROL_CARDS.map((item) => (
          <ControlCard item={item} key={item.title} />
        ))}
      </View>
    </View>
  );
}

export default function App() {
  const { width } = useWindowDimensions();
  const isWide = width >= 760;
  const [activeTab, setActiveTab] = useState('trip');
  const [origin, setOrigin] = useState('Accra');
  const [destination, setDestination] = useState('Kumasi');
  const [serviceType, setServiceType] = useState('Executive');
  const [pickupMode, setPickupMode] = useState('Home pickup');
  const [selectedOperatorId, setSelectedOperatorId] = useState('vvip');

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar style="dark" />
      <View style={styles.appShell}>
        <View style={styles.header}>
          <View style={styles.brandRow}>
            <View style={styles.brandMark}>
              <Feather color="#ffffff" name="navigation" size={20} />
            </View>
            <View>
              <Text style={styles.brandName}>Ghana Transit</Text>
              <Text style={styles.brandSub}>Long distance bus booking</Text>
            </View>
          </View>
          <View style={styles.headerBadge}>
            <Feather color="#0f766e" name="wifi" size={15} />
            <Text style={styles.headerBadgeText}>Realtime</Text>
          </View>
        </View>

        <View style={styles.tabBar}>
          <Pressable
            accessibilityRole="button"
            onPress={() => setActiveTab('trip')}
            style={[styles.tabButton, activeTab === 'trip' && styles.tabButtonActive]}
          >
            <Feather color={activeTab === 'trip' ? '#ffffff' : '#4b5563'} name="map-pin" size={17} />
            <Text style={[styles.tabText, activeTab === 'trip' && styles.tabTextActive]}>
              Book trip
            </Text>
          </Pressable>
          <Pressable
            accessibilityRole="button"
            onPress={() => setActiveTab('fleet')}
            style={[styles.tabButton, activeTab === 'fleet' && styles.tabButtonActive]}
          >
            <Feather color={activeTab === 'fleet' ? '#ffffff' : '#4b5563'} name="truck" size={17} />
            <Text style={[styles.tabText, activeTab === 'fleet' && styles.tabTextActive]}>
              Fleet tools
            </Text>
          </Pressable>
        </View>

        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {activeTab === 'trip' ? (
            <TripScreen
              destination={destination}
              isWide={isWide}
              origin={origin}
              pickupMode={pickupMode}
              selectedOperatorId={selectedOperatorId}
              serviceType={serviceType}
              setDestination={setDestination}
              setOrigin={setOrigin}
              setPickupMode={setPickupMode}
              setSelectedOperatorId={setSelectedOperatorId}
              setServiceType={setServiceType}
            />
          ) : (
            <FleetScreen isWide={isWide} />
          )}
        </ScrollView>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#f5f7fb',
  },
  appShell: {
    alignSelf: 'center',
    flex: 1,
    maxWidth: 1040,
    width: '100%',
  },
  header: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 18,
    paddingTop: 12,
    paddingBottom: 10,
  },
  brandRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 10,
  },
  brandMark: {
    alignItems: 'center',
    backgroundColor: '#0f766e',
    borderRadius: 14,
    height: 42,
    justifyContent: 'center',
    width: 42,
  },
  brandName: {
    color: '#111827',
    fontSize: 20,
    fontWeight: '800',
  },
  brandSub: {
    color: '#6b7280',
    fontSize: 12,
    marginTop: 2,
  },
  headerBadge: {
    alignItems: 'center',
    backgroundColor: '#dcfce7',
    borderRadius: 999,
    flexDirection: 'row',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 8,
  },
  headerBadgeText: {
    color: '#0f766e',
    fontSize: 12,
    fontWeight: '800',
  },
  tabBar: {
    backgroundColor: '#e5e7eb',
    borderRadius: 18,
    flexDirection: 'row',
    gap: 6,
    marginHorizontal: 18,
    padding: 5,
  },
  tabButton: {
    alignItems: 'center',
    borderRadius: 14,
    flex: 1,
    flexDirection: 'row',
    gap: 7,
    justifyContent: 'center',
    minHeight: 44,
  },
  tabButtonActive: {
    backgroundColor: '#111827',
  },
  tabText: {
    color: '#4b5563',
    fontSize: 14,
    fontWeight: '800',
  },
  tabTextActive: {
    color: '#ffffff',
  },
  scrollContent: {
    padding: 18,
    paddingBottom: 40,
  },
  screenGap: {
    gap: 18,
  },
  hero: {
    backgroundColor: '#ffffff',
    borderColor: '#e5e7eb',
    borderRadius: 8,
    borderWidth: 1,
    overflow: 'hidden',
  },
  heroWide: {
    flexDirection: 'row',
  },
  heroCopy: {
    flex: 1,
    gap: 14,
    padding: 20,
  },
  heroBadge: {
    alignItems: 'center',
    alignSelf: 'flex-start',
    backgroundColor: '#ecfdf5',
    borderRadius: 999,
    flexDirection: 'row',
    gap: 7,
    paddingHorizontal: 10,
    paddingVertical: 7,
  },
  heroBadgeText: {
    color: '#0f766e',
    fontSize: 12,
    fontWeight: '800',
  },
  heroTitle: {
    color: '#111827',
    fontSize: 32,
    fontWeight: '900',
    lineHeight: 38,
  },
  heroText: {
    color: '#4b5563',
    fontSize: 15,
    lineHeight: 22,
  },
  heroMetrics: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  heroVisual: {
    alignItems: 'center',
    backgroundColor: '#e0f2fe',
    justifyContent: 'center',
    minHeight: 220,
    padding: 22,
  },
  phoneFrame: {
    backgroundColor: '#111827',
    borderRadius: 28,
    height: 190,
    overflow: 'hidden',
    padding: 16,
    width: 138,
  },
  phoneBar: {
    alignSelf: 'center',
    backgroundColor: '#374151',
    borderRadius: 999,
    height: 5,
    marginBottom: 18,
    width: 44,
  },
  phoneRouteLine: {
    alignItems: 'center',
    flexDirection: 'row',
    marginBottom: 18,
  },
  phoneStop: {
    borderRadius: 999,
    height: 18,
    width: 18,
  },
  phoneRouteDash: {
    backgroundColor: '#9ca3af',
    flex: 1,
    height: 3,
  },
  phoneCardSmall: {
    backgroundColor: '#ffffff',
    borderRadius: 8,
    height: 38,
    marginBottom: 10,
  },
  phoneCardAlt: {
    backgroundColor: '#d1fae5',
    height: 46,
  },
  panel: {
    backgroundColor: '#ffffff',
    borderColor: '#e5e7eb',
    borderRadius: 8,
    borderWidth: 1,
    gap: 16,
    padding: 16,
  },
  panelTitleRow: {
    alignItems: 'flex-start',
    flexDirection: 'row',
    gap: 12,
    justifyContent: 'space-between',
  },
  panelKicker: {
    color: '#0f766e',
    fontSize: 12,
    fontWeight: '900',
    textTransform: 'uppercase',
  },
  panelTitle: {
    color: '#111827',
    fontSize: 21,
    fontWeight: '900',
    marginTop: 4,
  },
  panelBadge: {
    alignItems: 'center',
    backgroundColor: '#ecfdf5',
    borderRadius: 999,
    flexDirection: 'row',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 7,
  },
  panelBadgeText: {
    color: '#0f766e',
    fontSize: 12,
    fontWeight: '900',
  },
  formGroup: {
    gap: 8,
  },
  formLabel: {
    color: '#374151',
    fontSize: 13,
    fontWeight: '900',
  },
  chipRow: {
    flexDirection: 'row',
    gap: 8,
    paddingRight: 16,
  },
  chip: {
    alignItems: 'center',
    backgroundColor: '#f3f4f6',
    borderColor: '#e5e7eb',
    borderRadius: 999,
    borderWidth: 1,
    flexDirection: 'row',
    minHeight: 38,
    paddingHorizontal: 13,
  },
  chipSelected: {
    backgroundColor: '#0f766e',
    borderColor: '#0f766e',
  },
  chipIcon: {
    marginRight: 6,
  },
  chipText: {
    color: '#4b5563',
    fontSize: 13,
    fontWeight: '800',
  },
  chipTextSelected: {
    color: '#ffffff',
  },
  formSplit: {
    gap: 14,
  },
  formColumn: {
    gap: 8,
  },
  segmented: {
    backgroundColor: '#f3f4f6',
    borderRadius: 16,
    flexDirection: 'row',
    gap: 5,
    padding: 5,
  },
  segmentButton: {
    alignItems: 'center',
    borderRadius: 12,
    flex: 1,
    justifyContent: 'center',
    minHeight: 42,
    paddingHorizontal: 8,
  },
  segmentButtonActive: {
    backgroundColor: '#2563eb',
  },
  segmentText: {
    color: '#4b5563',
    fontSize: 13,
    fontWeight: '800',
  },
  segmentTextActive: {
    color: '#ffffff',
  },
  pickupSwitch: {
    backgroundColor: '#f3f4f6',
    borderRadius: 16,
    flexDirection: 'row',
    gap: 5,
    padding: 5,
  },
  pickupButton: {
    alignItems: 'center',
    borderRadius: 12,
    flex: 1,
    flexDirection: 'row',
    gap: 7,
    justifyContent: 'center',
    minHeight: 42,
    paddingHorizontal: 8,
  },
  pickupButtonActive: {
    backgroundColor: '#111827',
  },
  pickupText: {
    color: '#4b5563',
    fontSize: 13,
    fontWeight: '800',
  },
  pickupTextActive: {
    color: '#ffffff',
  },
  summaryCard: {
    backgroundColor: '#ffffff',
    borderColor: '#e5e7eb',
    borderRadius: 8,
    borderWidth: 1,
    gap: 14,
    padding: 16,
  },
  summaryTop: {
    alignItems: 'flex-start',
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
  },
  summaryLabel: {
    color: '#6b7280',
    fontSize: 12,
    fontWeight: '800',
  },
  summaryRoute: {
    color: '#111827',
    fontSize: 22,
    fontWeight: '900',
    marginTop: 3,
  },
  trafficBadge: {
    alignItems: 'center',
    backgroundColor: '#f3f4f6',
    borderRadius: 999,
    flexDirection: 'row',
    gap: 7,
    paddingHorizontal: 10,
    paddingVertical: 7,
  },
  trafficDot: {
    backgroundColor: '#0f766e',
    borderRadius: 999,
    height: 8,
    width: 8,
  },
  trafficDotHot: {
    backgroundColor: '#dc2626',
  },
  trafficBadgeText: {
    color: '#374151',
    fontSize: 12,
    fontWeight: '800',
  },
  routeMap: {
    backgroundColor: '#eff6ff',
    borderRadius: 8,
    minHeight: 150,
    overflow: 'hidden',
    padding: 18,
  },
  mapGrid: {
    ...StyleSheet.absoluteFillObject,
  },
  mapRoad: {
    backgroundColor: '#bfdbfe',
    borderRadius: 999,
    height: 7,
    opacity: 0.8,
    position: 'absolute',
    width: '78%',
  },
  mapRoadOne: {
    left: -20,
    top: 28,
    transform: [{ rotate: '-12deg' }],
  },
  mapRoadTwo: {
    right: -10,
    top: 78,
    transform: [{ rotate: '16deg' }],
  },
  mapRoadThree: {
    left: 44,
    bottom: 24,
    transform: [{ rotate: '-18deg' }],
  },
  routeLine: {
    alignItems: 'center',
    flexDirection: 'row',
    marginTop: 26,
  },
  routeDotOuter: {
    alignItems: 'center',
    backgroundColor: '#2563eb',
    borderColor: '#ffffff',
    borderRadius: 999,
    borderWidth: 4,
    height: 34,
    justifyContent: 'center',
    width: 34,
  },
  routeDotInner: {
    backgroundColor: '#ffffff',
    borderRadius: 999,
    height: 8,
    width: 8,
  },
  routeDotEnd: {
    backgroundColor: '#0f766e',
  },
  routeStop: {
    alignItems: 'center',
    backgroundColor: '#ffffff',
    borderColor: '#f59e0b',
    borderRadius: 999,
    borderWidth: 2,
    height: 28,
    justifyContent: 'center',
    width: 28,
  },
  routeLineDash: {
    borderColor: '#2563eb',
    borderStyle: 'dashed',
    borderTopWidth: 2,
    flex: 1,
    height: 2,
  },
  routeLabels: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 16,
  },
  routeCity: {
    color: '#111827',
    fontSize: 14,
    fontWeight: '900',
  },
  routeDistance: {
    color: '#2563eb',
    fontSize: 12,
    fontWeight: '900',
  },
  summaryMetrics: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  metricPill: {
    alignItems: 'center',
    backgroundColor: '#f9fafb',
    borderColor: '#e5e7eb',
    borderRadius: 8,
    borderWidth: 1,
    flexDirection: 'row',
    gap: 9,
    minHeight: 54,
    paddingHorizontal: 10,
    paddingVertical: 9,
  },
  metricIcon: {
    alignItems: 'center',
    borderRadius: 999,
    height: 32,
    justifyContent: 'center',
    width: 32,
  },
  metricTextWrap: {
    minWidth: 70,
  },
  metricLabel: {
    color: '#6b7280',
    fontSize: 11,
    fontWeight: '800',
  },
  metricValue: {
    color: '#111827',
    fontSize: 13,
    fontWeight: '900',
    marginTop: 2,
  },
  alertBox: {
    alignItems: 'flex-start',
    backgroundColor: '#fffbeb',
    borderColor: '#fde68a',
    borderRadius: 8,
    borderWidth: 1,
    flexDirection: 'row',
    gap: 10,
    padding: 12,
  },
  alertTextWrap: {
    flex: 1,
  },
  alertTitle: {
    color: '#92400e',
    fontSize: 13,
    fontWeight: '900',
  },
  alertText: {
    color: '#92400e',
    fontSize: 13,
    lineHeight: 18,
    marginTop: 2,
  },
  pickupFeeRow: {
    backgroundColor: '#f3f4f6',
    borderRadius: 8,
    padding: 11,
  },
  pickupFeeText: {
    color: '#4b5563',
    fontSize: 13,
    fontWeight: '700',
    lineHeight: 18,
  },
  sectionHeader: {
    alignItems: 'flex-end',
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
  },
  eyebrow: {
    color: '#0f766e',
    fontSize: 12,
    fontWeight: '900',
    letterSpacing: 0,
    textTransform: 'uppercase',
  },
  sectionTitle: {
    color: '#111827',
    fontSize: 22,
    fontWeight: '900',
    marginTop: 3,
  },
  sectionAction: {
    color: '#6b7280',
    fontSize: 13,
    fontWeight: '800',
  },
  operatorGrid: {
    gap: 12,
  },
  operatorGridWide: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  operatorCard: {
    backgroundColor: '#ffffff',
    borderColor: '#e5e7eb',
    borderRadius: 8,
    borderWidth: 1,
    flexGrow: 1,
    gap: 14,
    minWidth: 280,
    padding: 15,
  },
  operatorCardSelected: {
    borderColor: '#0f766e',
    borderWidth: 2,
  },
  operatorTop: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 11,
  },
  operatorLogo: {
    alignItems: 'center',
    borderRadius: 15,
    height: 48,
    justifyContent: 'center',
    width: 48,
  },
  operatorLogoText: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: '900',
  },
  operatorNameWrap: {
    flex: 1,
  },
  operatorName: {
    color: '#111827',
    fontSize: 16,
    fontWeight: '900',
  },
  operatorTerminal: {
    color: '#6b7280',
    fontSize: 12,
    marginTop: 3,
  },
  selectedIcon: {
    alignItems: 'center',
    backgroundColor: '#0f766e',
    borderRadius: 999,
    height: 28,
    justifyContent: 'center',
    width: 28,
  },
  operatorStats: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 9,
  },
  amenityRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  amenity: {
    alignItems: 'center',
    backgroundColor: '#ecfdf5',
    borderRadius: 999,
    flexDirection: 'row',
    gap: 5,
    paddingHorizontal: 9,
    paddingVertical: 6,
  },
  amenityText: {
    color: '#0f766e',
    fontSize: 11,
    fontWeight: '800',
  },
  operatorBottom: {
    alignItems: 'flex-end',
    borderTopColor: '#e5e7eb',
    borderTopWidth: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingTop: 12,
  },
  priceLabel: {
    color: '#6b7280',
    fontSize: 12,
    fontWeight: '800',
  },
  price: {
    color: '#111827',
    fontSize: 24,
    fontWeight: '900',
    marginTop: 1,
  },
  ratingBox: {
    alignItems: 'center',
    backgroundColor: '#fffbeb',
    borderRadius: 8,
    flexDirection: 'row',
    gap: 5,
    paddingHorizontal: 9,
    paddingVertical: 8,
  },
  ratingText: {
    color: '#111827',
    fontSize: 13,
    fontWeight: '900',
  },
  reliabilityText: {
    color: '#92400e',
    fontSize: 11,
    fontWeight: '800',
  },
  ticketCard: {
    backgroundColor: '#111827',
    borderRadius: 8,
    gap: 17,
    padding: 17,
  },
  ticketHeader: {
    alignItems: 'flex-start',
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
  },
  ticketKicker: {
    color: '#93c5fd',
    fontSize: 12,
    fontWeight: '900',
    textTransform: 'uppercase',
  },
  ticketTitle: {
    color: '#ffffff',
    fontSize: 19,
    fontWeight: '900',
    marginTop: 3,
  },
  ticketCode: {
    backgroundColor: '#f59e0b',
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 8,
  },
  ticketCodeText: {
    color: '#111827',
    fontSize: 12,
    fontWeight: '900',
  },
  ticketRouteRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 10,
  },
  ticketCity: {
    color: '#ffffff',
    flex: 1,
    fontSize: 20,
    fontWeight: '900',
  },
  ticketLine: {
    alignItems: 'center',
    backgroundColor: '#dcfce7',
    borderRadius: 999,
    height: 34,
    justifyContent: 'center',
    width: 34,
  },
  ticketMetaGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  ticketMeta: {
    backgroundColor: '#1f2937',
    borderRadius: 8,
    flexGrow: 1,
    minWidth: 130,
    padding: 11,
  },
  ticketMetaLabel: {
    color: '#9ca3af',
    fontSize: 11,
    fontWeight: '800',
  },
  ticketMetaValue: {
    color: '#ffffff',
    fontSize: 13,
    fontWeight: '900',
    marginTop: 4,
  },
  ticketFooter: {
    alignItems: 'center',
    borderTopColor: '#374151',
    borderTopWidth: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingTop: 15,
  },
  ticketTotal: {
    color: '#ffffff',
    fontSize: 28,
    fontWeight: '900',
  },
  payButton: {
    alignItems: 'center',
    backgroundColor: '#0f766e',
    borderRadius: 999,
    flexDirection: 'row',
    gap: 8,
    minHeight: 44,
    paddingHorizontal: 16,
  },
  payButtonText: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: '900',
  },
  featureGrid: {
    gap: 12,
  },
  featureGridWide: {
    flexDirection: 'row',
  },
  featureCard: {
    backgroundColor: '#ffffff',
    borderColor: '#e5e7eb',
    borderRadius: 8,
    borderWidth: 1,
    flex: 1,
    gap: 10,
    padding: 15,
  },
  featureIcon: {
    alignItems: 'center',
    borderRadius: 999,
    height: 42,
    justifyContent: 'center',
    width: 42,
  },
  featureTitle: {
    color: '#111827',
    fontSize: 16,
    fontWeight: '900',
  },
  featureBody: {
    color: '#4b5563',
    fontSize: 13,
    lineHeight: 19,
  },
  fleetHero: {
    backgroundColor: '#111827',
    borderRadius: 8,
    gap: 18,
    padding: 18,
  },
  eyebrowLight: {
    color: '#93c5fd',
    fontSize: 12,
    fontWeight: '900',
    textTransform: 'uppercase',
  },
  fleetHeroTitle: {
    color: '#ffffff',
    fontSize: 30,
    fontWeight: '900',
    lineHeight: 36,
    marginTop: 6,
  },
  fleetHeroText: {
    color: '#d1d5db',
    fontSize: 14,
    lineHeight: 21,
    marginTop: 10,
  },
  fleetHeroStats: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  fleetGrid: {
    gap: 12,
  },
  fleetGridWide: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  fleetCard: {
    backgroundColor: '#ffffff',
    borderColor: '#e5e7eb',
    borderRadius: 8,
    borderWidth: 1,
    flexGrow: 1,
    gap: 13,
    minWidth: 280,
    padding: 15,
  },
  fleetCardTop: {
    alignItems: 'flex-start',
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
  },
  fleetBus: {
    color: '#111827',
    fontSize: 18,
    fontWeight: '900',
  },
  fleetRoute: {
    color: '#6b7280',
    fontSize: 13,
    marginTop: 3,
  },
  statusBadge: {
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 7,
  },
  statusBadgeText: {
    fontSize: 11,
    fontWeight: '900',
  },
  healthRow: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  healthLabel: {
    color: '#4b5563',
    fontSize: 13,
    fontWeight: '800',
  },
  healthValue: {
    color: '#111827',
    fontSize: 14,
    fontWeight: '900',
  },
  progressTrack: {
    backgroundColor: '#e5e7eb',
    borderRadius: 999,
    height: 9,
    overflow: 'hidden',
  },
  progressFill: {
    borderRadius: 999,
    height: '100%',
  },
  fleetMetaRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 9,
  },
  serviceRow: {
    alignItems: 'center',
    backgroundColor: '#f9fafb',
    borderRadius: 8,
    flexDirection: 'row',
    gap: 8,
    padding: 10,
  },
  serviceText: {
    color: '#4b5563',
    fontSize: 13,
    fontWeight: '800',
  },
  controlGrid: {
    gap: 12,
  },
  controlGridWide: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  controlCard: {
    backgroundColor: '#ffffff',
    borderColor: '#e5e7eb',
    borderRadius: 8,
    borderWidth: 1,
    flexGrow: 1,
    gap: 7,
    minWidth: 220,
    padding: 15,
  },
  controlIcon: {
    alignItems: 'center',
    backgroundColor: '#f3f4f6',
    borderRadius: 999,
    height: 42,
    justifyContent: 'center',
    marginBottom: 4,
    width: 42,
  },
  controlMetric: {
    color: '#0f766e',
    fontSize: 22,
    fontWeight: '900',
  },
  controlTitle: {
    color: '#111827',
    fontSize: 15,
    fontWeight: '900',
  },
  controlDetail: {
    color: '#4b5563',
    fontSize: 13,
    lineHeight: 19,
  },
  pressed: {
    opacity: 0.75,
  },
});
