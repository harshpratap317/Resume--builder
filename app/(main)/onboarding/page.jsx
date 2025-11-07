// "use client";

import { getUserOnboardingStatus } from '@/actions/user'
import { industries } from '@/data/industries'
import React from 'react'
import OnboardingForm from './_components/onboarding-form';
import { redirect } from 'next/navigation';


//check user if is already onboarding
const OnboardingPage =async () => {

    const {isOnboarded}  = await getUserOnboardingStatus();

    if(isOnboarded){
        redirect("/dashboard")
    }
  return (
    <main>
        <OnboardingForm industries={industries}/>
    </main>
  )
}

export default OnboardingPage
