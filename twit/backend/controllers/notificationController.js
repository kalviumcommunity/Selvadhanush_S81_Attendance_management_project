import Notification from "../models/notificationModel.js";

// GET Notifications
export const getNotifications = async (req, res) => {
    try {
        const userId = req.user._id;

        const notifications = await Notification.find({ to: userId })
            .populate({ path: 'from', select: 'username profileImg' });

        await Notification.updateMany({ to: userId }, { read: true }); 

        res.status(200).json(notifications);
    } catch (error) {
        console.error(`Error fetching notifications: ${error.message}`);
        return res.status(500).json('Internal Server Error');
    }
};

// DELETE Notifications
export const deleteNotification = async (req, res) => {
    try {
        const userId = req.user._id;

        const result = await Notification.deleteMany({ to: userId });

      
        if (result.deletedCount === 0) {
            return res.status(404).json('No notifications found to delete');
        }

        res.status(200).json('Notifications deleted successfully');
    } catch (error) {
        console.error(`Error deleting notifications: ${error.message}`);
        return res.status(500).json('Internal Server Error');
    }
};
