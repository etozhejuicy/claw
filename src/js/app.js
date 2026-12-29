// import styles
import '../scss/app.scss';

// import modules
import './modules/isDarkTheme';

// import classes
import Header from './class/Header';
import Menu from './class/Menu';
import Modal from './class/Modal';
import Dropdown from './class/Dropdown';
import Tabs from './class/Tabs';

document.querySelectorAll('.dropdown-trigger').forEach((trigger) => {
    new Dropdown(trigger, { method: trigger.dataset.dropdownMethod || 'hover' });
});

window.tabs = new Tabs();
