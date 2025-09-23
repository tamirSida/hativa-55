import { NextResponse } from 'next/server';
import { initializeFirebase } from '@/lib/firebase/config';
import { collection, getDocs, orderBy, query, where } from 'firebase/firestore';

export async function GET() {
  try {
    // Initialize Firebase and get db instance
    const { db } = initializeFirebase();
    
    // Fetch all admin users from Firestore
    const adminUsersRef = collection(db, 'adminUsers');
    
    // First try to get all documents without ordering to see if collection exists
    let querySnapshot;
    try {
      const q = query(
        adminUsersRef, 
        where('isActive', '==', true),
        orderBy('createdAt', 'desc')
      );
      querySnapshot = await getDocs(q);
    } catch (orderError) {
      // If ordering fails (e.g., no index), try without ordering
      console.log('Ordering failed, trying without orderBy:', orderError);
      const q = query(adminUsersRef, where('isActive', '==', true));
      querySnapshot = await getDocs(q);
    }
    
    const adminUsers = querySnapshot.docs.map(doc => {
      const data = doc.data();
      return {
        uid: data.uid,
        email: data.email,
        displayName: data.displayName,
        createdAt: data.createdAt?.toDate?.()?.toISOString() || new Date().toISOString(),
        isActive: data.isActive,
        role: data.role
      };
    });

    return NextResponse.json({
      success: true,
      users: adminUsers
    });

  } catch (error) {
    console.error('Error fetching admin users:', error);
    return NextResponse.json(
      { error: 'Failed to fetch admin users', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}