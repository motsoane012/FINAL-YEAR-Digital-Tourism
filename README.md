# Digital Tourism Enhancement for Lesotho

A comprehensive web application designed to enhance tourism in Lesotho by connecting travellers, accommodation providers, and administrators through a unified platform.

## Overview

This project provides a digital platform for discovering attractions, finding places to stay, and planning trips across Lesotho. It features role-based access control for different user types and provides both public browsing and authenticated user experiences.

## Features

### For All Users (Guest Access)
- **Explore**: Browse attractions and places to stay across Lesotho's 10 districts
- **Map**: Interactive map view using Leaflet with OpenStreetMap
- **Place Details**: View detailed information about attractions and accommodations
- **Categories**: Filter by Mountains & passes, Waterfalls, Culture & heritage, Parks & reserves, and Landmarks

### For Travellers (Logged In)
- **Overview Dashboard**: Personalized dashboard showing trip statistics and stay requests
- **Itinerary Builder**: Plan trips with multiple destinations
- **Stay Requests**: Request accommodation at listed places
- **Profile Management**: Manage personal information
- **Save Places**: Save favorite attractions and accommodations

### For Providers (Logged In)
- **Overview Dashboard**: View new requests, upcoming guests, and statistics
- **Booking Requests**: Manage and respond to stay requests from travellers
- **My Listings**: Create and manage accommodation listings
- **Profile Management**: Manage provider information

### For Administrators (Logged In)
- **Overview Dashboard**: View system-wide statistics and totals
- **Provider Management**: Manage accommodation provider accounts
- **Place Management**: Review and approve/reject place listings
- **User Management**: Manage user accounts
- **Profile Management**: Manage administrator information

## Technology Stack

- **Frontend Framework**: React (bundled in a single-file architecture)
- **Database & Auth**: Supabase (PostgreSQL with Row Level Security)
- **Maps**: Leaflet with OpenStreetMap
- **Routing**: OSRM (Open Source Routing Machine) for road-based directions
- **Build Tool**: Vite

## Project Structure

```
FINAL-YEAR-Digital-Tourism/
├── docs/
│   ├── index.html    # Main HTML entry point
│   ├── app.js        # Complete application logic (React + libraries)
│   └── style.css     # Application styling
└── README.md         # This file
```

## Getting Started

### Prerequisites
- A modern web browser
- Supabase project (for production use)

### Running the Application

1. Clone the repository:
```bash
git clone <repository-url>
cd FINAL-YEAR-Digital-Tourism
```

2. Open `docs/index.html` in a web browser, or use a local server:
```bash
# Using Python
python -m http.server 8000

# Using Node.js (with http-server)
npx http-server docs
```

3. Navigate to `http://localhost:8000`

### Configuration

The Supabase connection is configured in `docs/app.js` (lines 65-69):

```javascript
window.__sb = supabase.createClient(
  "https://azzqxomugptiazskqith.supabase.co",
  "sb_publishable_0IJ1E8rvbgcWi2hj-T8GXw_oZkCmqi1",
  { auth: { persistSession: true, autoRefreshToken: true } },
);
```

To use your own Supabase project, update these values with your project URL and publishable key.

### Test Mode

For testing without a Supabase connection, set `LOCAL_MODE` to `true` in the app.js file (search for `[APP-04]`). This uses seed data instead of the live database.

## Recent Updates

### Access Control Enhancement
- **Overview Page Restriction**: The Overview page is now accessible only to logged-in users (Travellers, Providers, and Admins). Non-authenticated visitors are redirected to the Explore page as their starting screen.

## Districts Covered

The application covers all 10 districts of Lesotho:
- Berea
- Butha-Buthe
- Leribe
- Mafeteng
- Maseru
- Mohale's Hoek
- Mokhotlong
- Qacha's Nek
- Quthing
- Thaba-Tseka

## Development Notes

### Code Organization
The `app.js` file is organized with labeled sections for easy navigation:
- `[LIB-*]`: External libraries (React, Supabase, Leaflet)
- `[CONFIG]`: Configuration settings
- `[APP-*]`: Application-specific code (pages, functions, data)

### Error Handling
Errors are displayed in a red message at the bottom of the screen and in the browser console (F12).

## Future Enhancements

Potential areas for expansion:
- Multi-language support (Sesotho)
- Advanced trip planning with cost estimation
- Reviews and ratings system
- Social sharing features
- Mobile app development

## License

This project is part of a final-year academic project for Digital Tourism Enhancement in Lesotho.

## Contact

For questions or contributions, please refer to the project repository.
