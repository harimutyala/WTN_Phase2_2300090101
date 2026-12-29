package com.library.entity;

/** PENDING = waiting in the queue, READY = a copy is being held for the student. */
public enum ReservationStatus { PENDING, READY, FULFILLED, CANCELLED, EXPIRED }
