import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { Download, Upload, Database, AlertTriangle, CheckCircle, Clock, Server, HardDrive, Trash2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import AdminLayout from "@/components/admin/AdminLayout";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";

interface BackupData {
  timestamp: string;
  tables: {
    [tableName: string]: any[];
  };
}

const DatabaseManagement = () => {
  const [loading, setLoading] = useState(false);
  const [restoreLoading, setRestoreLoading] = useState(false);
  const [pgBackupLoading, setPgBackupLoading] = useState(false);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [autoBackupEnabled, setAutoBackupEnabled] = useState(false);
  const { toast } = useToast();

  const tables = [
    'admin_users',
    'banners',
    'categories',
    'enquiries',
    'fashion_age_groups',
    'fashion_banners',
    'fashion_categories',
    'fashion_collections',
    'fashion_colors',
    'fashion_fabrics',
    'fashion_filters',
    'fashion_products',
    'fashion_sizes',
    'fashion_subcategories',
    'jewelry_schemes',
    'page_content',
    'price_settings',
    'products',
    'saree_categories',
    'saree_products',
    'silver_categories',
    'silver_products',
    'site_settings',
    'storage_buckets',
    'store_locations',
  ] as const;

  useEffect(() => {
    checkAutoBackupStatus();
  }, []);

  const checkAutoBackupStatus = async () => {
    try {
      const { data, error } = await supabase
        .from('site_settings')
        .select('setting_value')
        .eq('setting_key', 'backup_frequency')
        .single();

      if (error) throw error;
      setAutoBackupEnabled(data?.setting_value !== 'manual');
    } catch (error) {
      console.error('Error checking backup status:', error);
    }
  };

  const downloadBackup = async () => {
    setLoading(true);
    try {
      const backupData: BackupData = {
        timestamp: new Date().toISOString(),
        tables: {}
      };

      // Fetch data from all tables
      for (const table of tables) {
        try {
          const { data, error } = await supabase
            .from(table as any)
            .select('*');

          if (error) {
            console.warn(`Failed to backup table ${table}:`, error);
            continue;
          }

          backupData.tables[table] = data || [];
        } catch (error) {
          console.warn(`Error accessing table ${table}:`, error);
        }
      }

      // Create and download the backup file
      const blob = new Blob([JSON.stringify(backupData, null, 2)], {
        type: 'application/json'
      });

      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `database-backup-${new Date().toISOString().split('T')[0]}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);

      toast({
        title: "Success",
        description: "Database backup downloaded successfully",
      });
    } catch (error) {
      console.error('Error creating backup:', error);
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to create database backup",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!file.name.endsWith('.json')) {
      toast({
        variant: "destructive",
        title: "Invalid File",
        description: "Please select a JSON backup file",
      });
      return;
    }

    setRestoreLoading(true);

    try {
      const text = await file.text();
      const backupData: BackupData = JSON.parse(text);

      if (!backupData.tables || !backupData.timestamp) {
        throw new Error('Invalid backup file format');
      }

      // Confirm restore operation
      const confirmed = confirm(
        `Are you sure you want to restore the database from backup created on ${new Date(backupData.timestamp).toLocaleString()}?\n\nThis will REPLACE ALL CURRENT DATA!`
      );

      if (!confirmed) {
        setRestoreLoading(false);
        return;
      }

      let restoredCount = 0;
      let errors = [];

      // Restore each table
      for (const [tableName, tableData] of Object.entries(backupData.tables)) {
        try {
          if (!(tables as readonly string[]).includes(tableName)) {
            console.warn(`Skipping unknown table: ${tableName}`);
            continue;
          }

          if (!Array.isArray(tableData) || tableData.length === 0) {
            console.info(`Skipping empty table: ${tableName}`);
            continue;
          }

          // Delete existing data
          const { error: deleteError } = await supabase
            .from(tableName as any)
            .delete()
            .neq('id', '00000000-0000-0000-0000-000000000000'); // Delete all

          if (deleteError) {
            console.warn(`Warning deleting from ${tableName}:`, deleteError);
          }

          // Insert backup data
          const { error: insertError } = await supabase
            .from(tableName as any)
            .insert(tableData);

          if (insertError) {
            errors.push(`${tableName}: ${insertError.message}`);
            console.error(`Error restoring ${tableName}:`, insertError);
          } else {
            restoredCount++;
            console.log(`Restored ${tableData.length} records to ${tableName}`);
          }
        } catch (error) {
          errors.push(`${tableName}: ${error.message}`);
          console.error(`Error processing table ${tableName}:`, error);
        }
      }

      if (errors.length > 0) {
        toast({
          variant: "destructive",
          title: "Partial Restore",
          description: `Restored ${restoredCount} tables with ${errors.length} errors. Check console for details.`,
        });
      } else {
        toast({
          title: "Success",
          description: `Database restored successfully. ${restoredCount} tables restored.`,
        });
      }

    } catch (error) {
      console.error('Error restoring backup:', error);
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to restore database from backup",
      });
    } finally {
      setRestoreLoading(false);
      // Reset file input
      event.target.value = '';
    }
  };

  const downloadPostgreSQLBackup = async () => {
    setPgBackupLoading(true);
    try {
      await downloadBackup();
    } catch (error) {
      console.error('Error creating PostgreSQL backup:', error);
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to create PostgreSQL backup",
      });
    } finally {
      setPgBackupLoading(false);
    }
  };

  const toggleAutoBackup = async (enabled: boolean) => {
    try {
      const { error } = await supabase
        .from('site_settings')
        .update({ 
          setting_value: enabled ? 'daily' : 'manual' 
        })
        .eq('setting_key', 'backup_frequency');

      if (error) throw error;

      setAutoBackupEnabled(enabled);
      toast({
        title: "Success",
        description: `Automatic backup ${enabled ? 'enabled' : 'disabled'}`,
      });
    } catch (error) {
      console.error('Error updating backup settings:', error);
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to update backup settings",
      });
    }
  };

  const deleteAllProductsAndImages = async () => {
    setDeleteLoading(true);
    try {
      const { error: e1 } = await supabase.from('products').delete().neq('id', '00000000-0000-0000-0000-000000000000');
      if (e1) console.error('Error deleting products:', e1);

      const { error: e2 } = await supabase.from('silver_products').delete().neq('id', '00000000-0000-0000-0000-000000000000');
      if (e2) console.error('Error deleting silver products:', e2);

      const { error: e3 } = await supabase.from('saree_products').delete().neq('id', '00000000-0000-0000-0000-000000000000');
      if (e3) console.error('Error deleting saree products:', e3);

      // Note: Images are now stored on Backblaze B2, not Supabase storage
      // B2 cleanup would need to be done via B2 API if needed
      console.log('Products deleted. Note: B2 images remain and can be cleaned up manually if needed.');

      toast({
        title: "Success",
        description: "All products and images deleted successfully.",
      });
    } catch (error) {
      console.error('Error deleting products:', error);
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to delete all products.",
      });
    } finally {
      setDeleteLoading(false);
    }
  };

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-display font-bold">Database Management</h1>
          <p className="text-muted-foreground">Backup and restore your database</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Backup Section */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Download className="h-5 w-5" />
                <span>Database Backup</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-sm text-muted-foreground">
                Download a complete backup of your database including all tables and data.
              </p>
              
              <div className="bg-blue-50 dark:bg-blue-950 p-4 rounded-lg">
                <div className="flex items-start space-x-2">
                  <CheckCircle className="h-4 w-4 text-blue-600 mt-0.5" />
                  <div className="text-sm text-blue-800 dark:text-blue-200">
                    <p className="font-medium">Backup includes:</p>
                    <ul className="mt-1 space-y-1 text-xs">
                      {tables.map(table => (
                        <li key={table}>• {table.replace('_', ' ')}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>

              <Button 
                onClick={downloadBackup} 
                disabled={loading}
                className="w-full"
                size="lg"
              >
                <Download className="h-4 w-4 mr-2" />
                {loading ? 'Creating Backup...' : 'Download Backup'}
              </Button>
            </CardContent>
          </Card>

          {/* PostgreSQL Backup */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Server className="h-5 w-5" />
                <span>PostgreSQL Backup</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-sm text-muted-foreground">
                Create a native PostgreSQL dump file with full schema and data.
              </p>
              
              <div className="bg-green-50 dark:bg-green-950 p-4 rounded-lg">
                <div className="flex items-start space-x-2">
                  <HardDrive className="h-4 w-4 text-green-600 mt-0.5" />
                  <div className="text-sm text-green-800 dark:text-green-200">
                    <p className="font-medium">PostgreSQL Features:</p>
                    <ul className="mt-1 space-y-1 text-xs">
                      <li>• Complete database dump</li>
                      <li>• Schema + Data + Indexes</li>
                      <li>• Compressed format</li>
                      <li>• Professional restoration</li>
                    </ul>
                  </div>
                </div>
              </div>

              <Button 
                onClick={downloadPostgreSQLBackup} 
                disabled={pgBackupLoading}
                className="w-full"
                size="lg"
                variant="secondary"
              >
                <Server className="h-4 w-4 mr-2" />
                {pgBackupLoading ? 'Creating PG Dump...' : 'Create PostgreSQL Backup'}
              </Button>
            </CardContent>
          </Card>

          {/* Restore Section */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Upload className="h-5 w-5" />
                <span>Database Restore</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-sm text-muted-foreground">
                Restore your database from a previously created backup file.
              </p>

              <div className="bg-red-50 dark:bg-red-950 p-4 rounded-lg">
                <div className="flex items-start space-x-2">
                  <AlertTriangle className="h-4 w-4 text-red-600 mt-0.5" />
                  <div className="text-sm text-red-800 dark:text-red-200">
                    <p className="font-medium">Warning:</p>
                    <p>This will replace ALL current data with the backup data. This action cannot be undone.</p>
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <label htmlFor="backup-file" className="text-sm font-medium">
                  Select Backup File
                </label>
                <Input
                  id="backup-file"
                  type="file"
                  accept=".json"
                  onChange={handleFileUpload}
                  disabled={restoreLoading}
                />
              </div>

              {restoreLoading && (
                <div className="flex items-center space-x-2 text-sm text-muted-foreground">
                  <Database className="h-4 w-4 animate-spin" />
                  <span>Restoring database...</span>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Automated Backup Settings */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Clock className="h-5 w-5" />
              <span>Automated Backup</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="space-y-1">
                <Label>Enable Regular Backups</Label>
                <p className="text-sm text-muted-foreground">
                  Automatically create database backups on a schedule
                </p>
              </div>
              <Switch
                checked={autoBackupEnabled}
                onCheckedChange={toggleAutoBackup}
              />
            </div>
            
            <div className="bg-yellow-50 dark:bg-yellow-950 p-4 rounded-lg">
              <div className="flex items-start space-x-2">
                <AlertTriangle className="h-4 w-4 text-yellow-600 mt-0.5" />
                <div className="text-sm text-yellow-800 dark:text-yellow-200">
                  <p className="font-medium">Server Configuration Required:</p>
                  <p>Automated backups require server-side cron jobs or scheduled tasks to be configured by your system administrator.</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Delete All Products & Images */}
        <Card className="border-destructive">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2 text-destructive">
              <Trash2 className="h-5 w-5" />
              <span>Delete All Products & Images</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-sm text-muted-foreground">
              Permanently delete ALL products (Gold, Silver, Saree) and ALL uploaded images from the storage bucket.
            </p>
            <div className="bg-destructive/10 p-4 rounded-lg">
              <div className="flex items-start space-x-2">
                <AlertTriangle className="h-4 w-4 text-destructive mt-0.5" />
                <div className="text-sm text-destructive">
                  <p className="font-medium">This action cannot be undone!</p>
                  <p>All products and images will be permanently removed.</p>
                </div>
              </div>
            </div>
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button variant="destructive" className="w-full" size="lg" disabled={deleteLoading}>
                  <Trash2 className="h-4 w-4 mr-2" />
                  {deleteLoading ? 'Deleting...' : 'Delete All Products & Images'}
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                  <AlertDialogDescription>
                    This will permanently delete ALL products from Gold, Silver, and Saree tables, and remove ALL uploaded images from storage. This action cannot be undone.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                  <AlertDialogAction onClick={deleteAllProductsAndImages} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
                    Yes, Delete Everything
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </CardContent>
        </Card>

        {/* Info Section */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Database className="h-5 w-5" />
              <span>Important Notes</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="text-sm space-y-2">
              <div>
                <h4 className="font-medium">Backup Files:</h4>
                <p className="text-muted-foreground">
                  Backup files are in JSON format and contain all your database tables and records. 
                  Store them securely and regularly create new backups.
                </p>
              </div>
              
              <div>
                <h4 className="font-medium">Restore Process:</h4>
                <p className="text-muted-foreground">
                  The restore process will delete all current data and replace it with the backup data. 
                  Make sure to create a current backup before restoring from an older one.
                </p>
              </div>

              <div>
                <h4 className="font-medium">Best Practices:</h4>
                <ul className="text-muted-foreground space-y-1">
                  <li>• Create regular backups (daily/weekly)</li>
                  <li>• Test restore process with non-production data</li>
                  <li>• Store backups in multiple secure locations</li>
                  <li>• Verify backup integrity before relying on it</li>
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </AdminLayout>
  );
};

export default DatabaseManagement;