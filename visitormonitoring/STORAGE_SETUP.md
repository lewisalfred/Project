# Storage Bucket Setup Instructions

## Create Visitor ID Images Storage Bucket

To enable image storage for visitor IDs, you need to create a Supabase Storage bucket:

### Option 1: Using Supabase Dashboard (Easiest)

1. Go to your Supabase project dashboard
2. Click on **Storage** in the left sidebar
3. Click **Create a new bucket**
4. Name it: `visitor-ids`
5. Uncheck **Private bucket** (to make it public for retrieval)
6. Click **Create bucket**

### Option 2: Using SQL Commands

1. Go to your Supabase project SQL Editor
2. Run the SQL from `create-storage-bucket.sql` file in this project
3. This will create the bucket with proper Row Level Security (RLS) policies

### Verify Setup

After creating the bucket:
- The system will automatically upload images to `visitor-ids` bucket when registering visitors
- Images are named `{visitor-id}.jpg` (e.g., `VIS-20251129-0001.jpg`)
- The database stores only the filename in `visitorsdata.id_image` column

### Benefits of Using Storage

- ✅ No encoding issues (proper binary file storage)
- ✅ Better performance for large images
- ✅ Scalable (no database size limits)
- ✅ Easy backup and management
- ✅ CDN support for faster retrieval

### Troubleshooting

If images don't display:
1. Check browser console for error messages
2. Verify bucket exists and is named `visitor-ids`
3. Ensure bucket is public (not private)
4. Check Supabase authentication is working
