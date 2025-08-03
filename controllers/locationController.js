const User = require('../models/User');

const updateLocation = async (req, res) => {
  try {
    const { userId, latitude, longitude } = req.body;

    // Validate input
    if (!userId || latitude === undefined || longitude === undefined) {
      return res.status(400).json({ message: 'userId, latitude, and longitude are required.' });
    }

    // Construct Google Maps link
    const googleMapsLink = `https://maps.google.com/?q=${latitude},${longitude}`;

    // Update user's location and timestamp
    const user = await User.findByIdAndUpdate(
      userId,
      {
        location: {
          latitude,
          longitude,
          googleMapsLink,
        },
        locationSetAt: new Date(), // ⏰ Set time of update
      },
      { new: true } // Return the updated user
    );

    if (!user) {
      return res.status(404).json({ message: 'User not found.' });
    }

    // Send success response
    return res.status(200).json({
      message: 'Location updated successfully.',
      location: user.location,
    });

  } catch (error) {
    console.error('Error updating location:', error);
    return res.status(500).json({ message: 'Internal server error.' });
  }
};

module.exports = {
  updateLocation,
};
