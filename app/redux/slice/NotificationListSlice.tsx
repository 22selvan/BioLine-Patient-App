import { createSlice } from '@reduxjs/toolkit';
import { NotificationListService } from '../service/NotificationListService';

const initialState = {
    notificationList: [],
};

export const NotificationListSlice = createSlice({
    name: 'notificationList',
    initialState,
    reducers: {},
    extraReducers: builder => {
        builder.addMatcher(
            NotificationListService.endpoints.NotificationList.matchFulfilled,
            (state, { payload }) => {
    
                if (payload.Code === 200) {
                    state.notificationList = payload.Message;
                }
            },
        );
    },
});

export const { } = NotificationListSlice.actions;

export default NotificationListSlice.reducer;


