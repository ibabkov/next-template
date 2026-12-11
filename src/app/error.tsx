'use client';

import React from 'react';

import { StatusPage } from '@/shared/views/dom';

export default function Error() {
	return <StatusPage title={'500'} description={"This page isn't working"} />;
}
