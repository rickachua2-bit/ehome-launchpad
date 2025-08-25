import { motion } from "framer-motion";
import { Card, CardContent, CardHeader } from "@/components/ui/card";

export const WalletSkeleton = () => (
  <Card className="overflow-hidden">
    <CardContent className="p-6">
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <motion.div 
            className="h-4 bg-muted rounded w-24"
            animate={{ opacity: [0.5, 1, 0.5] }}
            transition={{ duration: 1.5, repeat: Infinity }}
          />
          <motion.div 
            className="h-4 w-4 bg-muted rounded"
            animate={{ opacity: [0.5, 1, 0.5] }}
            transition={{ duration: 1.5, repeat: Infinity, delay: 0.2 }}
          />
        </div>
        <motion.div 
          className="h-8 bg-muted rounded w-32"
          animate={{ opacity: [0.5, 1, 0.5] }}
          transition={{ duration: 1.5, repeat: Infinity, delay: 0.4 }}
        />
        <motion.div 
          className="h-10 bg-muted rounded"
          animate={{ opacity: [0.5, 1, 0.5] }}
          transition={{ duration: 1.5, repeat: Infinity, delay: 0.6 }}
        />
      </div>
    </CardContent>
  </Card>
);

export const PropertySkeleton = () => (
  <div className="flex-none w-72 bg-card rounded-xl border">
    <motion.div 
      className="h-40 bg-muted rounded-t-xl"
      animate={{ opacity: [0.5, 1, 0.5] }}
      transition={{ duration: 1.5, repeat: Infinity }}
    />
    <div className="p-4 space-y-3">
      <motion.div 
        className="h-4 bg-muted rounded w-3/4"
        animate={{ opacity: [0.5, 1, 0.5] }}
        transition={{ duration: 1.5, repeat: Infinity, delay: 0.2 }}
      />
      <motion.div 
        className="h-3 bg-muted rounded w-1/2"
        animate={{ opacity: [0.5, 1, 0.5] }}
        transition={{ duration: 1.5, repeat: Infinity, delay: 0.4 }}
      />
      <div className="flex space-x-3">
        {[...Array(3)].map((_, i) => (
          <motion.div 
            key={i}
            className="h-3 bg-muted rounded w-8"
            animate={{ opacity: [0.5, 1, 0.5] }}
            transition={{ duration: 1.5, repeat: Infinity, delay: 0.6 + i * 0.1 }}
          />
        ))}
      </div>
      <motion.div 
        className="h-6 bg-muted rounded w-20"
        animate={{ opacity: [0.5, 1, 0.5] }}
        transition={{ duration: 1.5, repeat: Infinity, delay: 0.8 }}
      />
    </div>
  </div>
);

export const QuickStatsSkeleton = () => (
  <Card>
    <CardContent className="p-6">
      <div className="grid grid-cols-2 gap-4">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="text-center p-4 bg-muted/30 rounded-xl">
            <motion.div 
              className="h-6 bg-muted rounded w-8 mx-auto mb-2"
              animate={{ opacity: [0.5, 1, 0.5] }}
              transition={{ duration: 1.5, repeat: Infinity, delay: i * 0.1 }}
            />
            <motion.div 
              className="h-3 bg-muted rounded w-16 mx-auto"
              animate={{ opacity: [0.5, 1, 0.5] }}
              transition={{ duration: 1.5, repeat: Infinity, delay: 0.5 + i * 0.1 }}
            />
          </div>
        ))}
      </div>
    </CardContent>
  </Card>
);

export const ActivitySkeleton = () => (
  <Card>
    <CardHeader>
      <motion.div 
        className="h-5 bg-muted rounded w-32"
        animate={{ opacity: [0.5, 1, 0.5] }}
        transition={{ duration: 1.5, repeat: Infinity }}
      />
    </CardHeader>
    <CardContent>
      <div className="space-y-3">
        {[...Array(3)].map((_, i) => (
          <div key={i} className="flex items-center space-x-4 p-3">
            <motion.div 
              className="w-10 h-10 bg-muted rounded-full"
              animate={{ opacity: [0.5, 1, 0.5] }}
              transition={{ duration: 1.5, repeat: Infinity, delay: i * 0.1 }}
            />
            <div className="flex-1 space-y-2">
              <motion.div 
                className="h-4 bg-muted rounded w-3/4"
                animate={{ opacity: [0.5, 1, 0.5] }}
                transition={{ duration: 1.5, repeat: Infinity, delay: 0.2 + i * 0.1 }}
              />
              <motion.div 
                className="h-3 bg-muted rounded w-1/2"
                animate={{ opacity: [0.5, 1, 0.5] }}
                transition={{ duration: 1.5, repeat: Infinity, delay: 0.4 + i * 0.1 }}
              />
            </div>
            <motion.div 
              className="h-4 bg-muted rounded w-16"
              animate={{ opacity: [0.5, 1, 0.5] }}
              transition={{ duration: 1.5, repeat: Infinity, delay: 0.6 + i * 0.1 }}
            />
          </div>
        ))}
      </div>
    </CardContent>
  </Card>
);