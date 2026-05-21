import { createSlice } from '@reduxjs/toolkit';
import { AboutUsService } from '../service/AboutUsService';


const initialState = {
    aboutUs: [],
};

export const AboutUsSlice = createSlice({
    name: 'aboutUs',
    initialState,
    reducers: {},
    extraReducers: builder => {
        builder.addMatcher(
            AboutUsService.endpoints.AboutUs.matchFulfilled,
            (state, { payload }) => {
                console.log('payload', payload);
                if (payload.Code === 200) {
                    console.log(
                        'APISUCCESS-------AboutUs---------------->',
                        payload.Message,
                    );
                    state.aboutUs = payload.Message;
                }
            },
        );
    },
});

export const { } = AboutUsSlice.actions;

export default AboutUsSlice.reducer;