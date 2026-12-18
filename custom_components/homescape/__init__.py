"""Homescape: your home as a live 3D dollhouse in the Home Assistant sidebar.

Installed through HACS, this integration serves the built web app (the www/ folder of the release zip) from Home
Assistant itself and adds a "Homescape" panel to the sidebar. The panel loads the app in a same-origin iframe, so it
reuses the frontend's own login (src/ha/embed.ts): no second sign-in and no stored token. Works on every installation
type, also Container and Core, where Home Assistant apps (add-ons) are not available.
"""

from __future__ import annotations

from pathlib import Path

from homeassistant.components import frontend
from homeassistant.components.http import StaticPathConfig
from homeassistant.config_entries import ConfigEntry
from homeassistant.core import HomeAssistant
from homeassistant.exceptions import ConfigEntryError
from homeassistant.loader import async_get_integration

from .const import DOMAIN, PANEL_ICON, PANEL_TITLE, PANEL_URL_PATH, STATIC_URL

WWW = Path(__file__).parent / "www"


async def async_setup_entry(hass: HomeAssistant, entry: ConfigEntry) -> bool:
    """Serve the web app and add the sidebar panel."""
    if not await hass.async_add_executor_job((WWW / "index.html").is_file):
        raise ConfigEntryError(
            "The Homescape web app is missing (custom_components/homescape/www). Install Homescape through HACS, "
            "which downloads the release zip with the built app, or copy the built app (dist/ of npm run build) there."
        )

    data = hass.data.setdefault(DOMAIN, {})
    # A static path cannot be removed again: register it once per Home Assistant start, reload or not
    if not data.get("static"):
        await hass.http.async_register_static_paths(
            [StaticPathConfig(STATIC_URL, str(WWW), cache_headers=False)]
        )
        data["static"] = True

    # The version makes browsers load the new index.html after an update
    version = (await async_get_integration(hass, DOMAIN)).version
    try:
        frontend.async_register_built_in_panel(
            hass,
            component_name="iframe",
            sidebar_title=PANEL_TITLE,
            sidebar_icon=PANEL_ICON,
            frontend_url_path=PANEL_URL_PATH,
            config={"url": f"{STATIC_URL}/index.html?v={version}"},
            require_admin=False,
        )
    except ValueError as err:
        # Never take over a panel that something else registered at the same address
        raise ConfigEntryError(
            f"The sidebar address /{PANEL_URL_PATH} is already used by another panel"
        ) from err
    return True


async def async_unload_entry(hass: HomeAssistant, entry: ConfigEntry) -> bool:
    """Remove the sidebar panel (the files stay served until Home Assistant restarts)."""
    frontend.async_remove_panel(hass, PANEL_URL_PATH, warn_if_unknown=False)
    return True
