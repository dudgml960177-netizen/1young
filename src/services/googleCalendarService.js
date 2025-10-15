import { electronStore } from "@utils/electronStore";
// import log from 'electron-log/renderer'; // <-- [수정] 이 줄을 삭제했습니다.

const SCOPES = "https://www.googleapis.com/auth/calendar https://www.googleapis.com/auth/userinfo.email openid";
const AUTH_ENDPOINT = "https://accounts.google.com/o/oauth2/v2/auth";
const TOKEN_ENDPOINT = "https://oauth2.googleapis.com/token";
const CALENDAR_API_BASE = "https://www.googleapis.com/calendar/v3";

export class GoogleCalendarService {
    static instance;
    clientId;
    clientSecret;
    redirectUri;
    calendarListCache = {
        data: null,
        timestamp: 0,
    };
    CACHE_TTL = 5 * 60 * 1000; // 5분
    pendingRequests = new Map();

    constructor() {
        this.clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID || "";
        this.clientSecret = import.meta.env.VITE_GOOGLE_CLIENT_SECRET || "";
        this.redirectUri = "http://localhost:8080";
        if (!this.clientId || !this.clientSecret) {
            // [수정] log.error -> console.error
            console.error('CRITICAL: Google Client ID or Secret is missing. Check your .env file and ensure it is included in the build.');
        } else {
            // [수정] log.info -> console.info
            console.info('GoogleCalendarService initialized with Client ID.');
        }
    }

    static getInstance() {
        if (!GoogleCalendarService.instance) {
            GoogleCalendarService.instance = new GoogleCalendarService();
        }
        return GoogleCalendarService.instance;
    }

    getAuthUrl() {
        if (!this.clientId) {
            // [수정] log.error -> console.error
            console.error('Cannot generate auth URL: Google Client ID is missing.');
            return '';
        }
        const params = new URLSearchParams({
            client_id: this.clientId,
            redirect_uri: this.redirectUri,
            response_type: "code",
            scope: SCOPES,
            access_type: "offline",
            prompt: "consent",
        });
        const authUrl = `${AUTH_ENDPOINT}?${params.toString()}`;
        // [수정] log.info -> console.info
        console.info('Generated Google Auth URL:', authUrl);
        return authUrl;
    }

    async getTokenFromCode(code) {
        // [수정] log.info -> console.info
        console.info('Attempting to exchange authorization code for tokens...');
        const response = await fetch(TOKEN_ENDPOINT, {
            method: "POST",
            headers: { "Content-Type": "application/x-www-form-urlencoded" },
            body: new URLSearchParams({
                code: code.trim(),
                client_id: this.clientId,
                client_secret: this.clientSecret,
                redirect_uri: this.redirectUri,
                grant_type: "authorization_code",
            }),
        });
        if (!response.ok) {
            const errorData = await response.json().catch(() => ({}));
            // [수정] log.error -> console.error
            console.error("Token exchange failed:", { status: response.status, data: errorData });
            throw new Error(`Failed to exchange code for token: ${JSON.stringify(errorData)}`);
        }
        const data = await response.json();
        const auth = {
            access_token: data.access_token,
            refresh_token: data.refresh_token,
            scope: data.scope,
            token_type: data.token_type,
            expiry_date: Date.now() + data.expires_in * 1000,
        };
        // [수정] log.info -> console.info
        console.info('Successfully exchanged code for tokens. Storing tokens...');
        await electronStore.set("googleCalendarAuth", auth);
        return auth;
    }

    async getStoredAuth() {
        try {
            const auth = (await electronStore.get("googleCalendarAuth"));
            if (auth) {
                // [수정] log.info -> console.info
                console.info('Found stored Google authentication credentials.');
            } else {
                // [수정] log.info -> console.info
                console.info('No stored Google authentication credentials found.');
            }
            return auth || null;
        } catch (error) {
            // [수정] log.error -> console.error
            console.error("Failed to get stored auth:", error);
            return null;
        }
    }

    async refreshAccessToken(refreshToken) {
        // [수정] log.info -> console.info
        console.info('Refreshing access token...');
        const response = await fetch(TOKEN_ENDPOINT, {
            method: "POST",
            headers: {
                "Content-Type": "application/x-www-form-urlencoded",
            },
            body: new URLSearchParams({
                refresh_token: refreshToken,
                client_id: this.clientId,
                client_secret: this.clientSecret,
                grant_type: "refresh_token",
            }),
        });
        if (!response.ok) {
            // [수정] log.error -> console.error
            console.error('Failed to refresh access token.');
            throw new Error("Failed to refresh token");
        }
        const data = await response.json();
        const auth = {
            access_token: data.access_token,
            refresh_token: refreshToken, // Keep the original refresh token
            scope: data.scope,
            token_type: data.token_type,
            expiry_date: Date.now() + data.expires_in * 1000,
        };
        // [수정] log.info -> console.info
        console.info('Access token refreshed successfully.');
        await electronStore.set("googleCalendarAuth", auth);
        return auth;
    }

    async disconnect() {
        // [수정] log.info -> console.info
        console.info('Disconnecting Google Calendar...');
        const auth = await this.getStoredAuth();
        if (auth) {
            await fetch(`https://oauth2.googleapis.com/revoke?token=${auth.access_token}`, {
                method: "POST",
            });
            // [수정] log.info -> console.info
            console.info('Google token revoked.');
        }
        await electronStore.delete("googleCalendarAuth");
        await electronStore.delete("googleCalendarSyncState");
        this.clearCache();
        await this.clearAllSyncTokens();
        // [수정] log.info -> console.info
        console.info('Local Google Calendar data cleared.');
    }

    clearCache() {
        this.calendarListCache = {
            data: null,
            timestamp: 0,
        };
        this.pendingRequests.clear();
    }

    async saveSyncToken(calendarId, syncToken) {
        try {
            const syncTokens = (await electronStore.get("googleCalendarSyncTokens")) || {};
            syncTokens[calendarId] = syncToken;
            await electronStore.set("googleCalendarSyncTokens", syncTokens);
        } catch (error) {
            // [수정] log.error -> console.error
            console.error("Failed to save syncToken:", error);
        }
    }

    async loadSyncToken(calendarId) {
        try {
            const syncTokens = (await electronStore.get("googleCalendarSyncTokens")) || {};
            return syncTokens[calendarId] || null;
        } catch (error) {
            // [수정] log.error -> console.error
            console.error("Failed to load syncToken:", error);
            return null;
        }
    }

    async deleteSyncToken(calendarId) {
        try {
            const syncTokens = (await electronStore.get("googleCalendarSyncTokens")) || {};
            delete syncTokens[calendarId];
            await electronStore.set("googleCalendarSyncTokens", syncTokens);
        } catch (error) {
            // [수정] log.error -> console.error
            console.error("Failed to delete syncToken:", error);
        }
    }

    async clearAllSyncTokens() {
        try {
            await electronStore.delete("googleCalendarSyncTokens");
        } catch (error) {
            // [수정] log.error -> console.error
            console.error("Failed to clear syncTokens:", error);
        }
    }

    invalidateCalendarListCache() {
        this.calendarListCache = {
            data: null,
            timestamp: 0,
        };
    }

    async getUserEmail(accessToken) {
        let token = accessToken;
        if (!token) {
            const auth = await this.ensureValidToken();
            token = auth.access_token;
        }
        const response = await fetch("https://www.googleapis.com/oauth2/v2/userinfo", {
            headers: {
                Authorization: `Bearer ${token}`,
            },
        });
        if (!response.ok) {
            const errorData = await response.json().catch(() => ({}));
            // [수정] log.error -> console.error
            console.error("Failed to get user info:", errorData);
            throw new Error("Failed to get user info");
        }
        const data = await response.json();
        return data.email || "";
    }

    async fetchEvents(timeMin, timeMax, calendarIds) {
        const auth = await this.ensureValidToken();
        let calendars = await this.listCalendars();
        if (calendarIds && calendarIds.length > 0) {
            calendars = calendars.filter((cal) => calendarIds.includes(cal.id));
        }
        // [수정] log.info -> console.info
        console.info(`🚀 Fetching events from ${calendars.length} calendars in parallel...`);
        const eventPromises = calendars.map((calendar) => this.fetchEventsFromCalendar(calendar, auth.access_token, timeMin, timeMax));
        const results = await Promise.allSettled(eventPromises);
        const allEvents = [];
        const allDeletedIds = [];
        let successCount = 0;
        let failCount = 0;
        results.forEach((result, index) => {
            if (result.status === "fulfilled") {
                allEvents.push(...result.value.events);
                allDeletedIds.push(...result.value.deletedEventIds);
                successCount++;
            } else {
                failCount++;
                // [수정] log.warn -> console.warn
                console.warn(`Failed to fetch events from calendar: ${calendars[index].summary}`, result.reason);
            }
        });
        // [수정] log.info -> console.info
        console.info(`✅ Fetched ${allEvents.length} events, ${allDeletedIds.length} deleted (${successCount}/${calendars.length} calendars succeeded, ${failCount} failed)`);
        return {
            events: allEvents,
            deletedEventIds: allDeletedIds,
        };
    }

    async fetchEventsFromCalendar(calendar, accessToken, timeMin, timeMax) {
        const calendarId = calendar.id;
        const encodedCalendarId = encodeURIComponent(calendarId);
        const syncToken = await this.loadSyncToken(calendarId);
        const allEvents = [];
        const deletedIds = [];
        let pageToken = undefined;
        let nextSyncToken = undefined;
        try {
            do {
                const params = new URLSearchParams({
                    maxResults: "2500",
                    showDeleted: "true",
                });
                if (syncToken) {
                    params.append("syncToken", syncToken);
                    // [수정] log.info -> console.info
                    console.info(`📊 Incremental sync for calendar: ${calendar.summary}`);
                } else {
                    params.append("singleEvents", "false");
                    if (timeMin)
                        params.append("timeMin", timeMin.toISOString());
                    if (timeMax)
                        params.append("timeMax", timeMax.toISOString());
                    // [수정] log.info -> console.info
                    console.info(`🔄 Full sync for calendar: ${calendar.summary}`);
                }
                if (pageToken)
                    params.append("pageToken", pageToken);
                const response = await fetch(`${CALENDAR_API_BASE}/calendars/${encodedCalendarId}/events?${params.toString()}`, { headers: { Authorization: `Bearer ${accessToken}` } });
                if (!response.ok) {
                    if (response.status === 410 && syncToken) {
                        // [수정] log.warn -> console.warn
                        console.warn(`⚠️ syncToken invalid for ${calendar.summary}, performing full sync`);
                        await this.deleteSyncToken(calendarId);
                        return this.fetchEventsFromCalendar(calendar, accessToken, timeMin, timeMax);
                    }
                    throw new Error(`Failed to fetch events (HTTP ${response.status})`);
                }
                const data = await response.json();
                if (data.items && data.items.length > 0)
                    allEvents.push(...data.items);
                pageToken = data.nextPageToken;
                if (data.nextSyncToken)
                    nextSyncToken = data.nextSyncToken;
            } while (pageToken);
            if (nextSyncToken) {
                await this.saveSyncToken(calendarId, nextSyncToken);
                // [수정] log.info -> console.info
                console.info(`✅ Saved syncToken for ${calendar.summary}`);
            }
            const activeEvents = [];
            for (const event of allEvents) {
                if (event.status === "cancelled") {
                    deletedIds.push(`${calendarId}_${event.id}`);
                } else {
                    activeEvents.push({
                        id: `${calendarId}_${event.id}`,
                        originalEventId: event.id,
                        summary: event.summary || "제목 없음",
                        description: event.description || undefined,
                        calendarId: calendarId,
                        calendarName: calendar.summary,
                        start: {
                            dateTime: event.start?.dateTime || undefined,
                            date: event.start?.date || undefined,
                            timeZone: event.start?.timeZone || undefined,
                        },
                        end: {
                            dateTime: event.end?.dateTime || undefined,
                            date: event.end?.date || undefined,
                            timeZone: event.end?.timeZone || undefined,
                        },
                        colorId: event.colorId || undefined,
                        recurrence: event.recurrence || undefined,
                    });
                }
            }
            return { events: activeEvents, deletedEventIds: deletedIds };
        } catch (error) {
            // [수정] log.error -> console.error
            console.error(`Failed to fetch events from ${calendar.summary}:`, error);
            throw error;
        }
    }

    async createEvent(event, calendarId = "primary") {
        const auth = await this.ensureValidToken();
        const googleEvent = this.convertToGoogleEvent(event);
        const encodedCalendarId = encodeURIComponent(calendarId);
        const response = await fetch(`${CALENDAR_API_BASE}/calendars/${encodedCalendarId}/events`, {
            method: "POST",
            headers: {
                Authorization: `Bearer ${auth.access_token}`,
                "Content-Type": "application/json",
            },
            body: JSON.stringify(googleEvent),
        });
        if (!response.ok) {
            throw new Error("Failed to create event");
        }
        const data = await response.json();
        return data.id;
    }

    async updateEvent(googleEventId, event, calendarId = "primary") {
        const auth = await this.ensureValidToken();
        const googleEvent = this.convertToGoogleEvent(event);
        const encodedCalendarId = encodeURIComponent(calendarId);
        const response = await fetch(`${CALENDAR_API_BASE}/calendars/${encodedCalendarId}/events/${googleEventId}`, {
            method: "PUT",
            headers: {
                Authorization: `Bearer ${auth.access_token}`,
                "Content-Type": "application/json",
            },
            body: JSON.stringify(googleEvent),
        });
        if (!response.ok) {
            throw new Error("Failed to update event");
        }
    }

    async deleteEvent(googleEventId, calendarId = "primary") {
        const auth = await this.ensureValidToken();
        const encodedCalendarId = encodeURIComponent(calendarId);
        const response = await fetch(`${CALENDAR_API_BASE}/calendars/${encodedCalendarId}/events/${googleEventId}`, {
            method: "DELETE",
            headers: {
                Authorization: `Bearer ${auth.access_token}`,
            },
        });
        if (!response.ok) {
            throw new Error("Failed to delete event");
        }
    }

    formatDateOnly(date) {
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, "0");
        const day = String(date.getDate()).padStart(2, "0");
        return `${year}-${month}-${day}`;
    }

    convertToGoogleEvent(event) {
        const googleEvent = {
            summary: event.title,
            description: event.description || "",
        };
        if (event.isAllDay) {
            googleEvent.start = {
                date: this.formatDateOnly(event.date),
            };
            const endDate = event.endDate ? new Date(event.endDate) : new Date(event.date);
            endDate.setDate(endDate.getDate() + 1);
            googleEvent.end = {
                date: this.formatDateOnly(endDate),
            };
        } else {
            const startDateTime = this.combineDateAndTime(event.date, event.startTime);
            const endDateTime = event.endTime
                ? this.combineDateAndTime(event.endDate || event.date, event.endTime)
                : new Date(startDateTime.getTime() + 60 * 60 * 1000);
            googleEvent.start = {
                dateTime: startDateTime.toISOString(),
                timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone,
            };
            googleEvent.end = {
                dateTime: endDateTime.toISOString(),
                timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone,
            };
        }
        if (event.recurrence) {
            googleEvent.recurrence = this.convertToGoogleRecurrence(event.recurrence);
        }
        return googleEvent;
    }

    combineDateAndTime(date, time) {
        if (!time)
            return date;
        const [hours, minutes] = time.split(":").map(Number);
        const combined = new Date(date);
        combined.setHours(hours, minutes, 0, 0);
        return combined;
    }

    convertToGoogleRecurrence(recurrence) {
        const freq = recurrence.frequency.toUpperCase();
        const interval = recurrence.interval || 1;
        let rrule = `RRULE:FREQ=${freq};INTERVAL=${interval}`;
        if (recurrence.occurrences) {
            rrule += `;COUNT=${recurrence.occurrences}`;
        } else if (recurrence.endDate) {
            const until = recurrence.endDate.toISOString().replace(/[-:]/g, "").split(".")[0] + "Z";
            rrule += `;UNTIL=${until}`;
        }
        return [rrule];
    }

    async ensureValidToken() {
        let auth = await this.getStoredAuth();
        if (!auth) {
            throw new Error("Google Calendar not connected. Please authenticate first.");
        }
        if (auth.expiry_date < Date.now() + 5 * 60 * 1000) {
            auth = await this.refreshAccessToken(auth.refresh_token);
        }
        return auth;
    }

    async createCalendar(summary, description, timeZone) {
        const auth = await this.ensureValidToken();
        const calendarData = {
            summary,
            description,
            timeZone: timeZone || Intl.DateTimeFormat().resolvedOptions().timeZone,
        };
        const response = await fetch(`${CALENDAR_API_BASE}/calendars`, {
            method: "POST",
            headers: {
                Authorization: `Bearer ${auth.access_token}`,
                "Content-Type": "application/json",
            },
            body: JSON.stringify(calendarData),
        });
        if (!response.ok) {
            const errorData = await response.json().catch(() => ({}));
            // [수정] log.error -> console.error
            console.error("Failed to create calendar:", errorData);
            throw new Error(`Failed to create calendar: ${JSON.stringify(errorData)}`);
        }
        const data = await response.json();
        return data.id;
    }

    async shareCalendar(calendarId, email, role = "writer") {
        const auth = await this.ensureValidToken();
        const aclRule = {
            scope: { type: "user", value: email },
            role: role,
        };
        const encodedCalendarId = encodeURIComponent(calendarId);
        const response = await fetch(`${CALENDAR_API_BASE}/calendars/${encodedCalendarId}/acl`, {
            method: "POST",
            headers: {
                Authorization: `Bearer ${auth.access_token}`,
                "Content-Type": "application/json",
            },
            body: JSON.stringify(aclRule),
        });
        if (!response.ok) {
            const errorData = await response.json().catch(() => ({}));
            // [수정] log.error -> console.error
            console.error("Failed to share calendar:", errorData);
            throw new Error(`Failed to share calendar: ${JSON.stringify(errorData)}`);
        }
        const data = await response.json();
        return data.id;
    }

    async listCalendars(forceRefresh = false) {
        const now = Date.now();
        const cacheValid = this.calendarListCache.data !== null && now - this.calendarListCache.timestamp < this.CACHE_TTL;
        if (!forceRefresh && cacheValid) {
            // [수정] log.info -> console.info
            console.info("📦 Using cached calendar list");
            return this.calendarListCache.data;
        }
        const requestKey = "listCalendars";
        if (this.pendingRequests.has(requestKey)) {
            // [수정] log.info -> console.info
            console.info("🔄 Reusing pending calendar list request");
            return this.pendingRequests.get(requestKey);
        }
        const requestPromise = this.fetchCalendarList();
        this.pendingRequests.set(requestKey, requestPromise);
        try {
            const calendars = await requestPromise;
            this.calendarListCache = {
                data: calendars,
                timestamp: Date.now(),
            };
            // [수정] log.info -> console.info
            console.info(`✅ Fetched ${calendars.length} calendars from API`);
            return calendars;
        } finally {
            this.pendingRequests.delete(requestKey);
        }
    }

    async fetchCalendarList() {
        const auth = await this.ensureValidToken();
        const response = await fetch(`${CALENDAR_API_BASE}/users/me/calendarList`, {
            headers: { Authorization: `Bearer ${auth.access_token}` },
        });
        if (!response.ok) {
            const errorData = await response.json().catch(() => ({}));
            // [수정] log.error -> console.error
            console.error("Failed to list calendars:", errorData);
            throw new Error(`Failed to list calendars: ${JSON.stringify(errorData)}`);
        }
        const data = await response.json();
        return (data.items || []).map((calendar) => ({
            id: calendar.id,
            summary: calendar.summary,
            description: calendar.description,
            primary: calendar.primary,
            accessRole: calendar.accessRole,
        }));
    }

    async listCalendarShares(calendarId) {
        const auth = await this.ensureValidToken();
        const encodedCalendarId = encodeURIComponent(calendarId);
        const response = await fetch(`${CALENDAR_API_BASE}/calendars/${encodedCalendarId}/acl`, { headers: { Authorization: `Bearer ${auth.access_token}` } });
        if (!response.ok) {
            const errorData = await response.json().catch(() => ({}));
            // [수정] log.error -> console.error
            console.error("Failed to list calendar shares:", errorData);
            throw new Error(`Failed to list calendar shares: ${JSON.stringify(errorData)}`);
        }
        const data = await response.json();
        return (data.items || []).map((item) => ({
            id: item.id,
            role: item.role,
            scope: item.scope,
        }));
    }

    async removeCalendarShare(calendarId, ruleId) {
        const auth = await this.ensureValidToken();
        const encodedCalendarId = encodeURIComponent(calendarId);
        const encodedRuleId = encodeURIComponent(ruleId);
        const response = await fetch(`${CALENDAR_API_BASE}/calendars/${encodedCalendarId}/acl/${encodedRuleId}`, {
            method: "DELETE",
            headers: { Authorization: `Bearer ${auth.access_token}` },
        });
        if (!response.ok) {
            const errorData = await response.json().catch(() => ({}));
            // [수정] log.error -> console.error
            console.error("Failed to remove calendar share:", errorData);
            throw new Error(`Failed to remove calendar share: ${JSON.stringify(errorData)}`);
        }
    }

    async getOrCreateCalendarForCategory(categoryId, categoryName, categoryDescription) {
        if (categoryId === "default")
            return "primary";
        const calendars = await this.listCalendars();
        const existingCalendar = calendars.find(cal => cal.summary === `[Shinya] ${categoryName}`);
        if (existingCalendar)
            return existingCalendar.id;
        const calendarId = await this.createCalendar(`[Shinya] ${categoryName}`, categoryDescription, Intl.DateTimeFormat().resolvedOptions().timeZone);
        return calendarId;
    }

    async deleteCalendar(calendarId) {
        const auth = await this.ensureValidToken();
        const encodedCalendarId = encodeURIComponent(calendarId);
        const response = await fetch(`${CALENDAR_API_BASE}/calendars/${encodedCalendarId}`, {
            method: "DELETE",
            headers: { Authorization: `Bearer ${auth.access_token}` },
        });
        if (!response.ok) {
            const errorData = await response.json().catch(() => ({}));
            // [수정] log.error -> console.error
            console.error("Failed to delete calendar:", errorData);
            throw new Error(`Failed to delete calendar: ${JSON.stringify(errorData)}`);
        }
    }
}

export const googleCalendarService = GoogleCalendarService.getInstance();