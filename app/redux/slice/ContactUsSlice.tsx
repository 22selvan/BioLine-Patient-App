import { createSlice } from '@reduxjs/toolkit';
import { ContactUsService } from '../service/ContactUsService';


const initialState = {
    contactUs: [],
};

export const ContactUsSlice = createSlice({
    name: 'contactUs',
    initialState,
    reducers: {},
    extraReducers: builder => {
        builder.addMatcher(
            ContactUsService.endpoints.ContactUs.matchFulfilled,
            (state, { payload }) => {
                console.log('payload', payload);
                if (payload.Code === 200) {
                    console.log(
                        'APISUCCESS-------ContactUs---------------->',
                        payload.Message,
                    );
                    state.contactUs = payload.Message;
                }
            },
        );
    },
});

export const { } = ContactUsSlice.actions;

export default ContactUsSlice.reducer;