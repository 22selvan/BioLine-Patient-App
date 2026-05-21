import { createSlice } from '@reduxjs/toolkit';
import { LoginService } from '../service/LoginService';
import { NotificationUpdateService } from '../service/NotificationUpdateService';

const initialState = {
    notificationUpdate: [],
};

export const NotificationUpdateSlice = createSlice({
    name: 'notificationUpdate',
    initialState,
    reducers: {},
    extraReducers: builder => {
        builder.addMatcher(
            NotificationUpdateService.endpoints.NotificationUpdate.matchFulfilled,
            (state, { payload }) => {
                if (payload.Code === 200) {
                    state.notificationUpdate = payload.Message;
                }
            },
        );
    },
});

export const { } = NotificationUpdateSlice.actions;

export default NotificationUpdateSlice.reducer;


